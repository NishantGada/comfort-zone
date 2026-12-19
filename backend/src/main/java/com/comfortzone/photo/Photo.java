package com.comfortzone.photo;

import java.time.Instant;
import java.util.UUID;

import com.comfortzone.account.Account;
import com.comfortzone.toilet.Toilet;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** A photo is uploaded first, then attached to a toilet when the listing is submitted. */
@Entity
@Table(name = "photos")
public class Photo {

    @Id
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by")
    private Account uploadedBy;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "toilet_id")
    private Toilet toilet;
    private int position;
    private Instant uploadedAt;

    /** Required by JPA. */
    protected Photo() {
    }

    public Photo(Account uploadedBy) {
        this.id = UUID.randomUUID();
        this.uploadedBy = uploadedBy;
        this.uploadedAt = Instant.now();
    }

    public void attachTo(Toilet toilet, int position) {
        this.toilet = toilet;
        this.position = position;
    }

    /** A detached photo is deleted later by {@link UnusedPhotoCleaner}. */
    public void detach() {
        this.toilet = null;
    }

    public boolean isAttached() {
        return toilet != null;
    }

    public UUID getId() {
        return id;
    }

    public Account getUploadedBy() {
        return uploadedBy;
    }

    public Toilet getToilet() {
        return toilet;
    }
}
