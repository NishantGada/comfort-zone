package com.comfortzone.rating;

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

/** One person's opinion of one toilet. Rating again replaces the earlier one. */
@Entity
@Table(name = "ratings")
public class Rating {

    @Id
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "toilet_id")
    private Toilet toilet;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    private Account account;
    private int stars;
    private String comment;
    private Instant ratedAt;

    /** Required by JPA. */
    protected Rating() {
    }

    public Rating(Toilet toilet, Account account) {
        this.id = UUID.randomUUID();
        this.toilet = toilet;
        this.account = account;
    }

    public void update(int stars, String comment) {
        this.stars = stars;
        this.comment = comment;
        this.ratedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public Account getAccount() {
        return account;
    }

    public int getStars() {
        return stars;
    }

    public String getComment() {
        return comment;
    }

    public Instant getRatedAt() {
        return ratedAt;
    }
}
