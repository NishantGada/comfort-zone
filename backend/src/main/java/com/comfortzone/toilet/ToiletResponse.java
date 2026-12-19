package com.comfortzone.toilet;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import com.comfortzone.photo.PhotoResponse;
import com.comfortzone.rating.MyRating;

/** The full listing. */
public record ToiletResponse(
        UUID id,
        ToiletDetails details,
        Set<Feature> features,
        List<PhotoResponse> photos,
        double ratingAverage,
        int ratingCount,
        /** The viewer's own rating, or null if they have not rated it. */
        MyRating myRating,
        ToiletStatus status,
        String rejectionReason,
        Instant submittedAt,
        /** Only shared with the company. */
        String submittedByName,
        boolean mine,
        long version) {
}
