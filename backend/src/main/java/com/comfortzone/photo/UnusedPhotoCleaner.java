package com.comfortzone.photo;

import java.time.Duration;
import java.time.Instant;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Deletes photos that were uploaded but never became part of a listing. */
@Component
public class UnusedPhotoCleaner {

    private final PhotoRepository photos;
    private final PhotoStorage storage;
    private final Duration unusedAfter;

    public UnusedPhotoCleaner(PhotoRepository photos, PhotoStorage storage,
            @Value("${comfortzone.photos.unused-after}") Duration unusedAfter) {
        this.photos = photos;
        this.storage = storage;
        this.unusedAfter = unusedAfter;
    }

    @Scheduled(cron = "0 0 4 * * *")
    public void deleteUnusedPhotos() {
        for (Photo photo : photos.findByToiletIsNullAndUploadedAtBefore(Instant.now().minus(unusedAfter))) {
            photos.delete(photo);
            storage.delete(photo.getId());
        }
    }
}
