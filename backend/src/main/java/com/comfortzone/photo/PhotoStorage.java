package com.comfortzone.photo;

import java.util.UUID;

import org.springframework.core.io.Resource;

/** Where photo files are kept. Implement this to move from the local disk to cloud storage. */
public interface PhotoStorage {

    void save(UUID photoId, byte[] jpeg);

    Resource load(UUID photoId);

    void delete(UUID photoId);
}
