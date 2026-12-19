package com.comfortzone.account;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api")
public class AccountController {

    record RegisterRequest(
            @NotBlank(message = "Enter your name") @Size(max = 60, message = "Use 60 characters or fewer") String name,
            @NotBlank(message = "Enter your email") @Email(message = "Enter a valid email")
            @Size(max = 254, message = "Enter a valid email") String email,
            // bcrypt only reads the first 72 bytes.
            @NotNull(message = "Choose a password")
            @Size(min = 8, max = 72, message = "Use 8 to 72 characters") String password) {
    }

    record LoginRequest(
            @NotBlank(message = "Enter your email") String email,
            @NotBlank(message = "Enter your password") @Size(max = 72, message = "That password is too long")
            String password) {
    }

    record AccountResponse(UUID id, String name, String email, Role role) {

        static AccountResponse from(Account account) {
            return new AccountResponse(account.getId(), account.getName(), account.getEmail(), account.getRole());
        }
    }

    record SessionResponse(String token, AccountResponse account) {
    }

    private final AccountService accountService;
    private final TokenService tokenService;

    public AccountController(AccountService accountService, TokenService tokenService) {
        this.accountService = accountService;
        this.tokenService = tokenService;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    SessionResponse register(@Valid @RequestBody RegisterRequest request) {
        return startSession(
                accountService.create(request.name(), request.email(), request.password(), Role.USER));
    }

    @PostMapping("/auth/login")
    SessionResponse login(@Valid @RequestBody LoginRequest request) {
        return startSession(accountService.authenticate(request.email(), request.password()));
    }

    @GetMapping("/me")
    AccountResponse me(Viewer viewer) {
        return AccountResponse.from(accountService.get(viewer));
    }

    private SessionResponse startSession(Account account) {
        return new SessionResponse(tokenService.issueFor(account), AccountResponse.from(account));
    }
}
