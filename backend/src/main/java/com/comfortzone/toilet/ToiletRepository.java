package com.comfortzone.toilet;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import jakarta.persistence.LockModeType;

public interface ToiletRepository extends JpaRepository<Toilet, UUID>, ToiletSearch {

    List<Toilet> findBySubmittedByIdOrderBySubmittedAtDesc(UUID accountId);

    /** Oldest first, so nobody's submission waits forever. */
    List<Toilet> findTop100ByStatusOrderBySubmittedAtAsc(ToiletStatus status);

    /** Locks the row so that simultaneous ratings are counted one after the other. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Toilet t where t.id = :id")
    Optional<Toilet> findByIdForUpdate(UUID id);
}
