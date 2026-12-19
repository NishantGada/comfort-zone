package com.comfortzone.toilet;

import java.util.Set;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** What to look for. Every filter after the radius is optional; null means "any". */
public record SearchCriteria(
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude,
        @NotNull @DecimalMin("0.1") @DecimalMax("50") Double radiusKm,
        @Size(max = 100) String text,
        Boolean guarded,
        Boolean paid,
        Boolean safeForWomen,
        ToiletSize size,
        @Min(1) @Max(5) Integer minRating,
        Set<Feature> features) {
}
