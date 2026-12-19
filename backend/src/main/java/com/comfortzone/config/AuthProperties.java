package com.comfortzone.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Validated
@ConfigurationProperties("comfortzone.auth")
public record AuthProperties(
        @NotNull @Size(min = 32, message = "must be at least 32 characters; see local.properties.example")
        String tokenSecret,
        @NotNull Duration tokenLifetime) {
}
