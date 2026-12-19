package com.comfortzone;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

@ApiTest
class AccountTests {

    @Autowired
    private TestApi api;

    @Test
    void registersAndSignsInIgnoringEmailCase() throws Exception {
        String email = "Case" + System.nanoTime() + "@Example.com";
        String body = "{\"name\": \"Asha\", \"email\": \"%s\", \"password\": \"long-enough\"}";

        api.postJson("/api/auth/register", null, body.formatted(email))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.account.role").value("USER"));
        api.postJson("/api/auth/login", null, body.formatted(email.toUpperCase())).andExpect(status().isOk());
        api.postJson("/api/auth/register", null, body.formatted(email.toLowerCase())).andExpect(status().isConflict());
    }

    @Test
    void reportsEachInvalidField() throws Exception {
        api.postJson("/api/auth/register", null, "{\"name\": \" \", \"email\": \"nope\", \"password\": \"short\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").value("Enter your name"))
                .andExpect(jsonPath("$.fieldErrors.email").value("Enter a valid email"))
                .andExpect(jsonPath("$.fieldErrors.password").value("Use 8 to 72 characters"));
    }

    @Test
    void rejectsWrongPasswordsAndForgedTokens() throws Exception {
        api.postJson("/api/auth/login", null, "{\"email\": \"%s\", \"password\": \"wrong-password\"}"
                .formatted(TestApi.COMPANY_EMAIL)).andExpect(status().isUnauthorized());
        api.getJson("/api/me", null).andExpect(status().isUnauthorized());
        api.getJson("/api/me", "not.a.token").andExpect(status().isUnauthorized());
    }
}
