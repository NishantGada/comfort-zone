package com.comfortzone.toilet;

import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.comfortzone.account.Viewer;
import com.comfortzone.photo.Photo;
import com.comfortzone.photo.PhotoResponse;
import com.comfortzone.rating.MyRating;

/** Converts stored listings into what the app receives. */
@Component
public class ToiletMapper {

    public ToiletSummary toSummary(NearbyToilet nearby) {
        return toSummary(nearby.toilet(), nearby.distanceKm());
    }

    public ToiletSummary toSummary(Toilet toilet) {
        return toSummary(toilet, null);
    }

    private ToiletSummary toSummary(Toilet toilet, Double distanceKm) {
        ToiletDetails details = toilet.getDetails();
        List<Photo> photos = toilet.getPhotos();
        String coverPhotoUrl = photos.isEmpty() ? null : PhotoResponse.from(photos.getFirst()).url();
        return new ToiletSummary(toilet.getId(), details.name(), details.address(), details.latitude(),
                details.longitude(), distanceKm, toilet.getRatingAverage(), toilet.getRatingCount(),
                details.guarded(), details.hygiene(), details.size(), details.paid(), coverPhotoUrl,
                toilet.getStatus(), toilet.getRejectionReason());
    }

    public ToiletResponse toResponse(Toilet toilet, Viewer viewer, MyRating myRating) {
        return new ToiletResponse(toilet.getId(), toilet.getDetails(), Set.copyOf(toilet.getFeatures()),
                toilet.getPhotos().stream().map(PhotoResponse::from).toList(),
                toilet.getRatingAverage(), toilet.getRatingCount(), myRating,
                toilet.getStatus(), toilet.getRejectionReason(), toilet.getSubmittedAt(),
                viewer.isCompany() ? toilet.getSubmittedBy().getName() : null,
                viewer.is(toilet.getSubmittedBy()), toilet.getVersion());
    }
}
