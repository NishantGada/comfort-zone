# Comfort Zone

Find a public toilet nearby, or add one for others. Every toilet that people add is checked by the company before it appears in the app.

- `frontend/`: the app for iOS and Android (React Native, Expo SDK 58, TypeScript)
- `backend/`: the API (Java 25, Spring Boot 4, PostgreSQL)

## Run it

You need Java 25, Node 22.13 or later, and PostgreSQL on port 5433.

**First time only**

1. Create the database: `createdb -h localhost -p 5433 comfort_zone`. The backend creates the tables itself.
2. Copy `backend/local.properties.example` to `backend/local.properties` and fill it in. Git ignores that file.
3. Run `npm install` in `frontend/`.

**Every time**

```bash
cd backend && ./mvnw spring-boot:run
```

```bash
cd frontend && npm start
```

Scan the QR code with a phone that has Expo Go and is on the same Wi-Fi.

To verify toilets, sign in with the company account from `backend/local.properties`. A Review tab appears.

## Test data

With the backend running, this adds made-up toilets around Boston, Mumbai and London, some of them waiting for review:

```bash
cd backend && python3 test-data/load.py
```

Add `--clear` to remove them again. Listings and accounts made in the app are kept. The password of the test accounts is saved in `backend/local.properties`.

## Check it

```bash
cd backend && ./mvnw test
```

```bash
cd frontend && npm run typecheck && npx expo-doctor
```

The backend tests use their own schema, `comfort_zone_test`, so they don't touch your data.

## How a listing moves

```
submitted -> PENDING -> APPROVED (everyone can find it)
                ^   \-> REJECTED (with a reason)
                |          |
                +-- edited +
```

## How the code is organised

Both halves are grouped by feature, so everything about one topic is in one place.

| Backend package | What it does |
| --- | --- |
| `account` | Accounts, sign-in and tokens |
| `toilet` | Listings, their rules, and nearby search |
| `place` | Finding places by name. `PlaceFinder` is the interface to implement for another map provider |
| `photo` | Uploads. `PhotoStorage` is the interface to implement for cloud storage |
| `rating` | Stars and comments |
| `verification` | Approving and rejecting, for company accounts only |
| `common`, `config` | Error format, security and settings |

| Frontend folder | What it does |
| --- | --- |
| `src/app` | Screens. The file path is the route |
| `src/features` | The logic and parts of each feature |
| `src/components` | Shared building blocks such as buttons and chips |
| `src/theme` | Colours, spacing and text sizes |
| `src/lib` | API client and settings such as the radius options |

Files ending in `.web.tsx` are simple stand-ins for opening the app in a browser during development.

## Change the look

All colours come from one theme. To switch, change the theme assigned in `frontend/src/theme/index.ts`. To make a new one, copy a file in `frontend/src/theme/themes/` and edit its colours.

## Before releasing it

- Host the backend with HTTPS and set `EXPO_PUBLIC_API_URL` when building the app.
- Move photos from the local disk to cloud storage.
- Run or pay for a place search service. The free Photon server used now is meant for light use.
- Choose the permanent app IDs for iOS and Android in `frontend/app.json`.
- Add a Google Maps key for Android. Expo Go doesn't need one, but a released app does.
- Add password reset, account deletion and a limit on sign-in attempts.
