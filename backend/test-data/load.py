#!/usr/bin/env python3
"""Fills a local Comfort Zone with made-up toilets, or removes them again.

    python3 test-data/load.py           add the test data
    python3 test-data/load.py --clear   remove it, keeping everything else

Run it from the backend folder while the backend is running. Listings go through the real API, so
they follow the same rules as listings made in the app. Edit listings.json to change them.
"""
import json
import secrets
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

API = "http://localhost:8080"
HERE = Path(__file__).parent
SETTINGS = HERE.parent / "local.properties"
PHOTOS = HERE.parent / "data" / "photos"
DATABASE = ["psql", "-w", "-h", "localhost", "-p", "5433", "-d", "comfort_zone", "-v", "ON_ERROR_STOP=1", "-qAt"]

# Everything that --clear removes belongs to an account with this ending.
TEST_DOMAIN = "@test.comfortzone.example"
PEOPLE = ["Asha", "Ben", "Carla"]
NOTE = "Test listing with made-up details."
COMMENTS = {1: "Couldn't use it.", 2: "Only if you have to.", 3: "Does the job.", 4: "Clean and easy to find.",
            5: "Better than most cafes."}


def read_settings():
    lines = [line.strip() for line in SETTINGS.read_text().splitlines()]
    return dict(line.split("=", 1) for line in lines if "=" in line and not line.startswith("#"))


def test_password():
    """Keeps one password for all test people in local.properties, which Git ignores."""
    key = "comfortzone.test-data.password"
    saved = read_settings().get(key)
    if saved:
        return saved
    password = secrets.token_hex(6)
    with SETTINGS.open("a") as file:
        file.write(f"\n# Password of the test accounts made by test-data/load.py.\n{key}={password}\n")
    return password


def call(method, path, body=None, token=None, content_type="application/json"):
    data = body if isinstance(body, (bytes, type(None))) else json.dumps(body).encode()
    request = urllib.request.Request(API + path, data, method=method, headers={"Content-Type": content_type})
    if token:
        request.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(request) as response:
        answer = response.read()
    return json.loads(answer) if answer else None


def upload(name, token):
    boundary = "test-data"
    head = (f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{name}.jpg"\r\n'
            "Content-Type: image/jpeg\r\n\r\n")
    body = head.encode() + (HERE / "photos" / f"{name}.jpg").read_bytes() + f"\r\n--{boundary}--\r\n".encode()
    return call("POST", "/api/photos", body, token, f"multipart/form-data; boundary={boundary}")["id"]


def add_listing(listing, people, author, company):
    """`review` in the file is missing for approved listings, "pending", or the reason for rejecting."""
    details = {key: value for key, value in listing.items() if key not in ("ratings", "photos", "review")}
    details["description"] = NOTE
    details["stars"] = listing["ratings"][0]
    details["photoIds"] = [upload(name, people[author]) for name in listing["photos"]]
    toilet = call("POST", "/api/toilets", details, people[author])

    review = listing.get("review")
    decision = f"/api/verification/toilets/{toilet['id']}"
    if review == "pending":
        return
    if review:
        call("POST", f"{decision}/reject", {"version": toilet["version"], "reason": review}, company)
        return
    call("POST", f"{decision}/approve", {"version": toilet["version"]}, company)

    others = [name for name in people if name != author]
    for name, stars in zip(others, listing["ratings"][1:]):
        rating = {"stars": stars, "comment": COMMENTS[stars]}
        call("PUT", f"/api/toilets/{toilet['id']}/rating", rating, people[name])


def load():
    settings = read_settings()
    password = test_password()
    company = call("POST", "/api/auth/login", {"email": settings["comfortzone.company.email"],
                                               "password": settings["comfortzone.company.password"]})["token"]
    try:
        people = {name: call("POST", "/api/auth/register", {
            "name": f"{name} Test", "email": name.lower() + TEST_DOMAIN, "password": password})["token"]
            for name in PEOPLE}
    except urllib.error.HTTPError as error:
        if error.code == 409:
            sys.exit("The test data is already loaded. Run this with --clear first to start again.")
        raise

    listings = json.loads((HERE / "listings.json").read_text())
    for index, listing in enumerate(listings):
        add_listing(listing, people, PEOPLE[index % len(PEOPLE)], company)
    print(f"Added {len(listings)} toilets and {len(people)} test accounts.")


def clear():
    owned = f"select id from accounts where email like '%{TEST_DOMAIN}'"
    toilets = f"select id from toilets where submitted_by in ({owned})"
    photos = f"select id from photos where uploaded_by in ({owned}) or toilet_id in ({toilets})"
    files = subprocess.run([*DATABASE, "-c", photos], check=True, capture_output=True, text=True).stdout.split()

    # A test account may have rated a real toilet, so those averages are worked out again.
    subprocess.run([*DATABASE, "-1", "-c", f"""
        create temp table rated as
            select distinct toilet_id from ratings where account_id in ({owned}) and toilet_id not in ({toilets});
        delete from photos where uploaded_by in ({owned}) or toilet_id in ({toilets});
        delete from ratings where account_id in ({owned});
        delete from toilets where submitted_by in ({owned});
        update toilets t set
            rating_count = (select count(*) from ratings r where r.toilet_id = t.id),
            rating_average = coalesce((select avg(stars) from ratings r where r.toilet_id = t.id), 0)
            where id in (select toilet_id from rated);
        delete from accounts where email like '%{TEST_DOMAIN}';"""], check=True)
    for photo in files:
        (PHOTOS / f"{photo}.jpg").unlink(missing_ok=True)
    print("Removed the test data.")


if __name__ == "__main__":
    clear() if "--clear" in sys.argv[1:] else load()
