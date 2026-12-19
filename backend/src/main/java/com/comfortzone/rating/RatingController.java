package com.comfortzone.rating;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.comfortzone.account.Viewer;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/toilets/{toiletId}")
public class RatingController {

    record RatingRequest(
            @NotNull(message = "Choose 1 to 5 stars") @Min(1) @Max(5) Integer stars,
            @Size(max = 500, message = "Use 500 characters or fewer") String comment) {
    }

    private final RatingService ratingService;

    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    @GetMapping("/ratings")
    List<RatingResponse> recent(@PathVariable UUID toiletId) {
        return ratingService.findRecent(toiletId);
    }

    @PutMapping("/rating")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void rate(@PathVariable UUID toiletId, @Valid @RequestBody RatingRequest request, Viewer viewer) {
        ratingService.rate(toiletId, request.stars(), request.comment(), viewer);
    }
}
