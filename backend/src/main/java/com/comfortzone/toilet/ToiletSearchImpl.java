package com.comfortzone.toilet;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Tuple;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;

/** Spring Data plugs this into {@link ToiletRepository} because of its name. */
class ToiletSearchImpl implements ToiletSearch {

    /** Rounded down from 111.2, so the box is never smaller than the circle inside it. */
    private static final double KM_PER_DEGREE = 110;

    private final EntityManager entityManager;

    ToiletSearchImpl(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Override
    public List<NearbyToilet> search(SearchCriteria criteria, int limit) {
        CriteriaBuilder builder = entityManager.getCriteriaBuilder();
        CriteriaQuery<Tuple> query = builder.createTupleQuery();
        Root<Toilet> toilet = query.from(Toilet.class);
        Path<ToiletDetails> details = toilet.get("details");

        Expression<Double> distance = builder.function("distance_km", Double.class,
                builder.literal(criteria.latitude()), builder.literal(criteria.longitude()),
                details.get("latitude"), details.get("longitude"));

        List<Predicate> conditions = new ArrayList<>();
        conditions.add(builder.equal(toilet.get("status"), ToiletStatus.APPROVED));
        addBoundingBox(conditions, criteria, builder, details);
        conditions.add(builder.lessThanOrEqualTo(distance, criteria.radiusKm()));
        addFilters(conditions, criteria, builder, toilet, details);

        query.multiselect(toilet, distance)
                .where(conditions.toArray(Predicate[]::new))
                .orderBy(builder.asc(distance));

        return entityManager.createQuery(query).setMaxResults(limit).getResultList().stream()
                .map(row -> new NearbyToilet(row.get(0, Toilet.class), row.get(1, Double.class)))
                .toList();
    }

    /** A cheap, index-friendly check that skips far-away rows before the exact distance is measured. */
    private void addBoundingBox(List<Predicate> conditions, SearchCriteria criteria, CriteriaBuilder builder,
            Path<ToiletDetails> details) {
        double latitudeRange = criteria.radiusKm() / KM_PER_DEGREE;
        double south = criteria.latitude() - latitudeRange;
        double north = criteria.latitude() + latitudeRange;
        conditions.add(builder.between(details.get("latitude"), south, north));

        // Lines of longitude are closest together at the edge of the box nearest a pole.
        double nearestPole = Math.max(Math.abs(south), Math.abs(north));
        if (nearestPole >= 90) {
            return;
        }
        double longitudeRange = latitudeRange / Math.cos(Math.toRadians(nearestPole));
        double west = criteria.longitude() - longitudeRange;
        double east = criteria.longitude() + longitudeRange;
        // Near the 180° line the box would wrap around, so leave it to the exact distance.
        if (west >= -180 && east <= 180) {
            conditions.add(builder.between(details.get("longitude"), west, east));
        }
    }

    private void addFilters(List<Predicate> conditions, SearchCriteria criteria, CriteriaBuilder builder,
            Root<Toilet> toilet, Path<ToiletDetails> details) {
        if (criteria.text() != null && !criteria.text().isBlank()) {
            conditions.add(matchesText(criteria.text(), builder, details));
        }
        if (criteria.guarded() != null) {
            conditions.add(builder.equal(details.get("guarded"), criteria.guarded()));
        }
        if (criteria.paid() != null) {
            conditions.add(builder.equal(details.get("paid"), criteria.paid()));
        }
        if (Boolean.TRUE.equals(criteria.safeForWomen())) {
            conditions.add(builder.isTrue(details.get("womenSafeHygiene")));
            conditions.add(builder.isTrue(details.get("womenSafeLocality")));
        }
        if (criteria.size() != null) {
            conditions.add(builder.equal(details.get("size"), criteria.size()));
        }
        if (criteria.minRating() != null) {
            conditions.add(builder.ge(toilet.<Double>get("ratingAverage"), criteria.minRating()));
        }
        if (criteria.features() != null) {
            for (Feature feature : criteria.features()) {
                conditions.add(builder.isMember(feature, toilet.get("features")));
            }
        }
    }

    private Predicate matchesText(String text, CriteriaBuilder builder, Path<ToiletDetails> details) {
        // Treat % and _ as ordinary characters rather than wildcards.
        String escaped = text.strip().toLowerCase(Locale.ROOT).replaceAll("([\\\\%_])", "\\\\$1");
        String pattern = "%" + escaped + "%";
        return builder.or(
                builder.like(builder.lower(details.get("name")), pattern, '\\'),
                builder.like(builder.lower(details.get("address")), pattern, '\\'),
                builder.like(builder.lower(details.get("description")), pattern, '\\'));
    }
}
