package com.comfortzone.toilet;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comfortzone.account.Account;
import com.comfortzone.account.AccountService;
import com.comfortzone.account.Viewer;
import com.comfortzone.common.NotFoundException;
import com.comfortzone.photo.PhotoService;
import com.comfortzone.rating.RatingService;

@Service
public class ToiletService {

    private static final int MAX_RESULTS = 100;

    private final ToiletRepository toilets;
    private final ToiletMapper mapper;
    private final AccountService accountService;
    private final PhotoService photoService;
    private final RatingService ratingService;

    public ToiletService(ToiletRepository toilets, ToiletMapper mapper, AccountService accountService,
            PhotoService photoService, RatingService ratingService) {
        this.toilets = toilets;
        this.mapper = mapper;
        this.accountService = accountService;
        this.photoService = photoService;
        this.ratingService = ratingService;
    }

    @Transactional(readOnly = true)
    public List<ToiletSummary> search(SearchCriteria criteria) {
        return toilets.search(criteria, MAX_RESULTS).stream().map(mapper::toSummary).toList();
    }

    @Transactional(readOnly = true)
    public List<ToiletSummary> findMine(Viewer viewer) {
        return toilets.findBySubmittedByIdOrderBySubmittedAtDesc(viewer.accountId()).stream()
                .map(mapper::toSummary).toList();
    }

    @Transactional(readOnly = true)
    public ToiletResponse get(UUID id, Viewer viewer) {
        return toResponse(findVisible(id, viewer), viewer);
    }

    @Transactional
    public ToiletResponse submit(ToiletRequest request, Viewer viewer) {
        Account account = accountService.get(viewer);
        Toilet toilet = toilets.save(new Toilet(account, request.toDetails(), request.features()));
        savePhotosAndRating(toilet, account, request);
        return toResponse(toilet, viewer);
    }

    @Transactional
    public ToiletResponse resubmit(UUID id, ToiletRequest request, Viewer viewer) {
        Toilet toilet = toilets.findByIdForUpdate(id)
                .filter(found -> viewer.is(found.getSubmittedBy()))
                .orElseThrow(ToiletService::notFound);
        toilet.resubmit(request.toDetails(), request.features());
        savePhotosAndRating(toilet, toilet.getSubmittedBy(), request);
        return toResponse(toilet, viewer);
    }

    private void savePhotosAndRating(Toilet toilet, Account account, ToiletRequest request) {
        toilet.replacePhotos(photoService.attach(request.photoIds(), account, toilet));
        ratingService.record(toilet, account, request.stars(), null);
        // Saves now, so that the response carries the new version number.
        toilets.flush();
    }

    /** Unverified listings are only visible to their contributor and the company. */
    private Toilet findVisible(UUID id, Viewer viewer) {
        return toilets.findById(id)
                .filter(toilet -> toilet.isApproved() || viewer.isCompany() || viewer.is(toilet.getSubmittedBy()))
                .orElseThrow(ToiletService::notFound);
    }

    private ToiletResponse toResponse(Toilet toilet, Viewer viewer) {
        return mapper.toResponse(toilet, viewer, ratingService.findStars(toilet.getId(), viewer));
    }

    private static NotFoundException notFound() {
        return new NotFoundException("We couldn't find this toilet.");
    }
}
