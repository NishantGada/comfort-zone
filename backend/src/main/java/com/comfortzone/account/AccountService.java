package com.comfortzone.account;

import java.util.Locale;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.comfortzone.common.ConflictException;
import com.comfortzone.common.UnauthorizedException;

@Service
public class AccountService {

    private final AccountRepository accounts;
    private final PasswordEncoder passwordEncoder;
    /** Compared against when an email is unknown, so both cases take equally long. */
    private final String placeholderHash;

    public AccountService(AccountRepository accounts, PasswordEncoder passwordEncoder) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
        this.placeholderHash = passwordEncoder.encode("placeholder");
    }

    @Transactional
    public Account create(String name, String email, String password, Role role) {
        String normalizedEmail = normalize(email);
        if (accounts.existsByEmail(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists.");
        }
        return accounts.save(new Account(name.strip(), normalizedEmail, passwordEncoder.encode(password), role));
    }

    @Transactional(readOnly = true)
    public Account authenticate(String email, String password) {
        Optional<Account> account = accounts.findByEmail(normalize(email));
        String hash = account.map(Account::getPasswordHash).orElse(placeholderHash);
        boolean passwordMatches = passwordEncoder.matches(password, hash);

        if (account.isEmpty() || !passwordMatches) {
            throw new UnauthorizedException("That email and password don't match.");
        }
        return account.get();
    }

    @Transactional(readOnly = true)
    public Account get(Viewer viewer) {
        return accounts.findById(viewer.accountId())
                .orElseThrow(() -> new UnauthorizedException("Please sign in again."));
    }

    @Transactional(readOnly = true)
    public boolean exists(String email) {
        return accounts.existsByEmail(normalize(email));
    }

    private String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
