package com.comfortzone.rating;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RatingRepository extends JpaRepository<Rating, UUID> {

    record Overview(double average, long count) {
    }

    Optional<Rating> findByToiletIdAndAccountId(UUID toiletId, UUID accountId);

    @EntityGraph(attributePaths = "account")
    List<Rating> findTop50ByToiletIdOrderByRatedAtDesc(UUID toiletId);

    @Query("select avg(r.stars), count(r) from Rating r where r.toilet.id = :toiletId")
    Overview summarize(UUID toiletId);
}
