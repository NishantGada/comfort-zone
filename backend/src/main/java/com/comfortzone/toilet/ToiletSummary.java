package com.comfortzone.toilet;

import java.util.UUID;

/** The short version of a listing, used for lists and map pins. */
public record ToiletSummary(
        UUID id,
        String name,
        String address,
        double latitude,
        double longitude,
        /** Null when the list is not about a place, such as "my listings". */
        Double distanceKm,
        double ratingAverage,
        int ratingCount,
        boolean guarded,
        Hygiene hygiene,
        ToiletSize size,
        Boolean paid,
        String coverPhotoUrl,
        ToiletStatus status,
        String rejectionReason) {
}
