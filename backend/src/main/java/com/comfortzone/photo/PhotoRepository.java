package com.comfortzone.photo;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PhotoRepository extends JpaRepository<Photo, UUID> {

    List<Photo> findByToiletIsNullAndUploadedAtBefore(Instant cutoff);
}
