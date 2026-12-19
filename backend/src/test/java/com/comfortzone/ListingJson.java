package com.comfortzone;

/** A valid listing body with the parts that tests like to change. */
record ListingJson(String name, double latitude, double longitude, boolean paid, int stars, String photoId) {

    static ListingJson at(String name, double latitude, double longitude) {
        return new ListingJson(name, latitude, longitude, false, 4, null);
    }

    ListingJson withPaid(boolean newPaid) {
        return new ListingJson(name, latitude, longitude, newPaid, stars, photoId);
    }

    ListingJson withName(String newName) {
        return new ListingJson(newName, latitude, longitude, paid, stars, photoId);
    }

    ListingJson withPhoto(String newPhotoId) {
        return new ListingJson(name, latitude, longitude, paid, stars, newPhotoId);
    }

    @Override
    public String toString() {
        return """
                {"name": "%s", "latitude": %s, "longitude": %s, "paid": %s, "stars": %d, "photoIds": ["%s"],
                 "guarded": true, "hygiene": "CLEAN", "size": "MEDIUM", "feeNote": "1 coin",
                 "womenSafeHygiene": true, "womenSafeLocality": true, "features": ["SOAP", "WOMENS_SECTION"]}"""
                .formatted(name, latitude, longitude, paid, stars, photoId);
    }
}
