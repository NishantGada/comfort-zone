package com.comfortzone.toilet;

import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.hibernate.annotations.BatchSize;

import com.comfortzone.account.Account;
import com.comfortzone.common.ConflictException;
import com.comfortzone.photo.Photo;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

/** A listing and the rules for how it moves through verification. */
@Entity
@Table(name = "toilets")
public class Toilet {

    @Id
    private UUID id;
    @Embedded
    private ToiletDetails details;
    @ElementCollection
    @CollectionTable(name = "toilet_features", joinColumns = @JoinColumn(name = "toilet_id"))
    @Column(name = "feature")
    @Enumerated(EnumType.STRING)
    private Set<Feature> features = EnumSet.noneOf(Feature.class);
    // Loads photos for many toilets in one query instead of one query each.
    @BatchSize(size = 100)
    @OneToMany(mappedBy = "toilet")
    @OrderBy("position")
    private List<Photo> photos = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    private ToiletStatus status;
    private String rejectionReason;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitted_by")
    private Account submittedBy;
    private Instant submittedAt;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private Account reviewedBy;
    private Instant reviewedAt;

    // Kept here so that lists do not have to recalculate them from every rating.
    private double ratingAverage;
    private int ratingCount;

    /** Detects two people changing the same listing at once. */
    @Version
    private long version;

    /** Required by JPA. */
    protected Toilet() {
    }

    public Toilet(Account submittedBy, ToiletDetails details, Set<Feature> features) {
        this.id = UUID.randomUUID();
        this.submittedBy = submittedBy;
        submit(details, features);
    }

    /** Replaces the details and sends the listing back for verification. */
    public void resubmit(ToiletDetails details, Set<Feature> features) {
        if (status == ToiletStatus.APPROVED) {
            throw new ConflictException("This toilet is already listed, so it can't be edited.");
        }
        submit(details, features);
    }

    private void submit(ToiletDetails details, Set<Feature> features) {
        this.details = details;
        this.features.clear();
        this.features.addAll(features);
        this.status = ToiletStatus.PENDING;
        this.rejectionReason = null;
        this.submittedAt = Instant.now();
        this.reviewedBy = null;
        this.reviewedAt = null;
    }

    public void approve(Account reviewer) {
        review(reviewer, ToiletStatus.APPROVED, null);
    }

    public void reject(Account reviewer, String reason) {
        review(reviewer, ToiletStatus.REJECTED, reason);
    }

    private void review(Account reviewer, ToiletStatus decision, String reason) {
        if (status != ToiletStatus.PENDING) {
            throw new ConflictException("This toilet has already been reviewed.");
        }
        this.status = decision;
        this.rejectionReason = reason;
        this.reviewedBy = reviewer;
        this.reviewedAt = Instant.now();
    }

    public void replacePhotos(List<Photo> newPhotos) {
        photos.stream().filter(photo -> !newPhotos.contains(photo)).forEach(Photo::detach);
        photos.clear();
        photos.addAll(newPhotos);
    }

    public void updateRating(double average, int count) {
        this.ratingAverage = average;
        this.ratingCount = count;
    }

    public boolean isApproved() {
        return status == ToiletStatus.APPROVED;
    }

    public UUID getId() {
        return id;
    }

    public ToiletDetails getDetails() {
        return details;
    }

    public Set<Feature> getFeatures() {
        return features;
    }

    public List<Photo> getPhotos() {
        return photos;
    }

    public ToiletStatus getStatus() {
        return status;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public Account getSubmittedBy() {
        return submittedBy;
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }

    public double getRatingAverage() {
        return ratingAverage;
    }

    public int getRatingCount() {
        return ratingCount;
    }

    public long getVersion() {
        return version;
    }
}
