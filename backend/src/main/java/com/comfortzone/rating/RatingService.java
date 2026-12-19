package com.comfortzone.rating;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comfortzone.account.Account;
import com.comfortzone.account.AccountService;
import com.comfortzone.account.Viewer;
import com.comfortzone.common.NotFoundException;
import com.comfortzone.toilet.Toilet;
import com.comfortzone.toilet.ToiletRepository;

@Service
public class RatingService {

    private final RatingRepository ratings;
    private final ToiletRepository toilets;
    private final AccountService accountService;

    public RatingService(RatingRepository ratings, ToiletRepository toilets, AccountService accountService) {
        this.ratings = ratings;
        this.toilets = toilets;
        this.accountService = accountService;
    }

    /** Rates a listed toilet. */
    @Transactional
    public void rate(UUID toiletId, int stars, String comment, Viewer viewer) {
        Account account = accountService.get(viewer);
        Toilet toilet = toilets.findByIdForUpdate(toiletId)
                .filter(Toilet::isApproved)
                .orElseThrow(RatingService::toiletNotFound);
        record(toilet, account, stars, comment);
    }

    /** Saves the rating and refreshes the toilet's average. */
    @Transactional
    public void record(Toilet toilet, Account account, int stars, String comment) {
        Rating rating = ratings.findByToiletIdAndAccountId(toilet.getId(), account.getId())
                .orElseGet(() -> new Rating(toilet, account));
        rating.update(stars, comment == null || comment.isBlank() ? null : comment.strip());
        ratings.saveAndFlush(rating);

        RatingRepository.Overview overview = ratings.summarize(toilet.getId());
        toilet.updateRating(overview.average(), Math.toIntExact(overview.count()));
    }

    @Transactional(readOnly = true)
    public List<RatingResponse> findRecent(UUID toiletId) {
        toilets.findById(toiletId).filter(Toilet::isApproved).orElseThrow(RatingService::toiletNotFound);
        return ratings.findTop50ByToiletIdOrderByRatedAtDesc(toiletId).stream().map(RatingResponse::from).toList();
    }

    /** The viewer's own rating, or null if they have not rated this toilet. */
    @Transactional(readOnly = true)
    public MyRating findMine(UUID toiletId, Viewer viewer) {
        if (viewer.accountId() == null) {
            return null;
        }
        return ratings.findByToiletIdAndAccountId(toiletId, viewer.accountId())
                .map(rating -> new MyRating(rating.getStars(), rating.getComment())).orElse(null);
    }

    private static NotFoundException toiletNotFound() {
        return new NotFoundException("We couldn't find this toilet.");
    }
}
