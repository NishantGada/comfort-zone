package com.comfortzone.photo;

import java.util.UUID;

public record PhotoResponse(UUID id, String url) {

    public static PhotoResponse from(Photo photo) {
        return new PhotoResponse(photo.getId(), "/api/photos/" + photo.getId());
    }
}
