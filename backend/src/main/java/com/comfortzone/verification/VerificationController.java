package com.comfortzone.verification;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.comfortzone.account.Viewer;
import com.comfortzone.toilet.ToiletSummary;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** SecurityConfig only lets company accounts in here. */
@RestController
@RequestMapping("/api/verification/toilets")
public class VerificationController {

    record ApproveRequest(@NotNull Long version) {
    }

    record RejectRequest(
            @NotNull Long version,
            @NotBlank(message = "Tell the contributor why")
            @Size(max = 500, message = "Use 500 characters or fewer") String reason) {
    }

    private final VerificationService verificationService;

    public VerificationController(VerificationService verificationService) {
        this.verificationService = verificationService;
    }

    @GetMapping
    List<ToiletSummary> pending() {
        return verificationService.findPending();
    }

    @PostMapping("/{id}/approve")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void approve(@PathVariable UUID id, @Valid @RequestBody ApproveRequest request, Viewer viewer) {
        verificationService.approve(id, request.version(), viewer);
    }

    @PostMapping("/{id}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reject(@PathVariable UUID id, @Valid @RequestBody RejectRequest request, Viewer viewer) {
        verificationService.reject(id, request.version(), request.reason(), viewer);
    }
}
