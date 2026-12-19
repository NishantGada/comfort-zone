package com.comfortzone.toilet;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** A new or edited listing as sent by the app. */
public record ToiletRequest(
        @NotBlank(message = "Give this toilet a name")
        @Size(max = 80, message = "Use 80 characters or fewer") String name,
        @Size(max = 1000, message = "Use 1000 characters or fewer") String description,
        @Size(max = 200, message = "Use 200 characters or fewer") String address,
        @NotNull(message = "Choose the location") @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @NotNull(message = "Choose the location") @DecimalMin("-180") @DecimalMax("180") Double longitude,
        @NotNull(message = "Say whether it is guarded") Boolean guarded,
        @NotNull(message = "Describe the hygiene") Hygiene hygiene,
        ToiletSize size,
        Boolean paid,
        @Size(max = 60, message = "Use 60 characters or fewer") String feeNote,
        Boolean womenSafeHygiene,
        Boolean womenSafeLocality,
        @Size(max = 100, message = "Use 100 characters or fewer") String openingHours,
        Set<@NotNull Feature> features,
        @NotNull(message = "Add at least one photo")
        @Size(min = 1, max = 5, message = "Add 1 to 5 photos") List<@NotNull UUID> photoIds,
        @NotNull(message = "Rate it out of 5") @Min(1) @Max(5) Integer stars) {

    public ToiletRequest {
        features = features == null ? Set.of() : features;
    }

    ToiletDetails toDetails() {
        return new ToiletDetails(name.strip(), blankToNull(description), blankToNull(address), latitude, longitude,
                guarded, hygiene, size, paid, Boolean.TRUE.equals(paid) ? blankToNull(feeNote) : null,
                womenSafeHygiene, womenSafeLocality, blankToNull(openingHours));
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }
}
