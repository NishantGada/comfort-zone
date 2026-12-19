package com.comfortzone.photo;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comfortzone.account.Account;
import com.comfortzone.account.AccountService;
import com.comfortzone.account.Viewer;
import com.comfortzone.common.InvalidRequestException;
import com.comfortzone.toilet.Toilet;

@Service
public class PhotoService {

    private final PhotoRepository photos;
    private final PhotoStorage storage;
    private final ImageSanitizer sanitizer;
    private final AccountService accountService;

    public PhotoService(PhotoRepository photos, PhotoStorage storage, ImageSanitizer sanitizer,
            AccountService accountService) {
        this.photos = photos;
        this.storage = storage;
        this.sanitizer = sanitizer;
        this.accountService = accountService;
    }

    public Photo upload(Viewer viewer, byte[] content) {
        Account account = accountService.get(viewer);
        byte[] jpeg = sanitizer.toCleanJpeg(content);
        Photo photo = photos.save(new Photo(account));
        storage.save(photo.getId(), jpeg);
        return photo;
    }

    public Resource load(UUID photoId) {
        return storage.load(photoId);
    }

    /** Attaches photos in the given order. Each must belong to the account and not be used elsewhere. */
    @Transactional
    public List<Photo> attach(List<UUID> photoIds, Account owner, Toilet toilet) {
        List<Photo> attached = new ArrayList<>();
        for (UUID photoId : photoIds.stream().distinct().toList()) {
            Photo photo = photos.findById(photoId)
                    .filter(found -> isUsable(found, owner, toilet))
                    .orElseThrow(() -> new InvalidRequestException("One of the photos is no longer available. Add it again."));
            photo.attachTo(toilet, attached.size());
            attached.add(photo);
        }
        return attached;
    }

    private boolean isUsable(Photo photo, Account owner, Toilet toilet) {
        boolean isOwned = photo.getUploadedBy().getId().equals(owner.getId());
        boolean isFree = !photo.isAttached() || photo.getToilet().getId().equals(toilet.getId());
        return isOwned && isFree;
    }
}
