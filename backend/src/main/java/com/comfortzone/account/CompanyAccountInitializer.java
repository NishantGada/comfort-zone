package com.comfortzone.account;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Creates the company account from local.properties, since nobody can register as one. */
@Component
public class CompanyAccountInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CompanyAccountInitializer.class);

    private final AccountService accountService;
    private final String email;
    private final String password;

    public CompanyAccountInitializer(AccountService accountService,
            @Value("${comfortzone.company.email:}") String email,
            @Value("${comfortzone.company.password:}") String password) {
        this.accountService = accountService;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() || password.isBlank()) {
            log.warn("No company account is configured, so nobody can verify listings.");
            return;
        }
        if (!accountService.exists(email)) {
            accountService.create("Comfort Zone", email, password, Role.COMPANY);
            log.info("Created the company account.");
        }
    }
}
