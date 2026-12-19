package com.comfortzone.toilet;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

/** Everything the contributor tells us about a toilet. Null means they left the question unanswered. */
@Embeddable
public record ToiletDetails(
        String name,
        String description,
        String address,
        double latitude,
        double longitude,
        boolean guarded,
        @Enumerated(EnumType.STRING) Hygiene hygiene,
        @Enumerated(EnumType.STRING) ToiletSize size,
        Boolean paid,
        String feeNote,
        Boolean womenSafeHygiene,
        Boolean womenSafeLocality,
        String openingHours) {
}
