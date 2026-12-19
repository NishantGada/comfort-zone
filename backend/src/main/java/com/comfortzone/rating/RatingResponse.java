package com.comfortzone.rating;

import java.time.Instant;
import java.util.UUID;

public record RatingResponse(UUID id, String authorName, int stars, String comment, Instant ratedAt) {

    static RatingResponse from(Rating rating) {
        return new RatingResponse(rating.getId(), firstName(rating.getAccount().getName()), rating.getStars(),
                rating.getComment(), rating.getRatedAt());
    }

    /** Ratings are public, so only show a first name. */
    private static String firstName(String name) {
        return name.split("\\s+", 2)[0];
    }
}
