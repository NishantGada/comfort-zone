package com.comfortzone.photo;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import com.comfortzone.common.NotFoundException;

@Component
public class LocalPhotoStorage implements PhotoStorage {

    private final Path directory;

    public LocalPhotoStorage(@Value("${comfortzone.photos.directory}") Path directory) throws IOException {
        this.directory = Files.createDirectories(directory);
    }

    @Override
    public void save(UUID photoId, byte[] jpeg) {
        try {
            Files.write(pathOf(photoId), jpeg);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @Override
    public Resource load(UUID photoId) {
        Path path = pathOf(photoId);
        if (!Files.exists(path)) {
            throw new NotFoundException("This photo doesn't exist.");
        }
        return new FileSystemResource(path);
    }

    @Override
    public void delete(UUID photoId) {
        try {
            Files.deleteIfExists(pathOf(photoId));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private Path pathOf(UUID photoId) {
        return directory.resolve(photoId + ".jpg");
    }
}
