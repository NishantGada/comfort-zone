package com.comfortzone.verification;

import java.util.List;
import java.util.UUID;
import java.util.function.BiConsumer;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comfortzone.account.Account;
import com.comfortzone.account.AccountService;
import com.comfortzone.account.Viewer;
import com.comfortzone.common.ConflictException;
import com.comfortzone.common.NotFoundException;
import com.comfortzone.toilet.Toilet;
import com.comfortzone.toilet.ToiletMapper;
import com.comfortzone.toilet.ToiletRepository;
import com.comfortzone.toilet.ToiletStatus;
import com.comfortzone.toilet.ToiletSummary;

/** The company's side of the app: deciding which submissions get listed. */
@Service
public class VerificationService {

    private final ToiletRepository toilets;
    private final ToiletMapper mapper;
    private final AccountService accountService;

    public VerificationService(ToiletRepository toilets, ToiletMapper mapper, AccountService accountService) {
        this.toilets = toilets;
        this.mapper = mapper;
        this.accountService = accountService;
    }

    @Transactional(readOnly = true)
    public List<ToiletSummary> findPending() {
        return toilets.findTop100ByStatusOrderBySubmittedAtAsc(ToiletStatus.PENDING).stream()
                .map(mapper::toSummary).toList();
    }

    @Transactional
    public void approve(UUID toiletId, long version, Viewer viewer) {
        decide(toiletId, version, viewer, Toilet::approve);
    }

    @Transactional
    public void reject(UUID toiletId, long version, String reason, Viewer viewer) {
        decide(toiletId, version, viewer, (toilet, reviewer) -> toilet.reject(reviewer, reason.strip()));
    }

    /** The version proves the reviewer saw the latest edit, not an older one. */
    private void decide(UUID toiletId, long version, Viewer viewer, BiConsumer<Toilet, Account> decision) {
        Account reviewer = accountService.get(viewer);
        Toilet toilet = toilets.findByIdForUpdate(toiletId)
                .orElseThrow(() -> new NotFoundException("We couldn't find this toilet."));
        if (toilet.getVersion() != version) {
            throw new ConflictException("This listing changed since you opened it. Refresh and check it again.");
        }
        decision.accept(toilet, reviewer);
    }
}
