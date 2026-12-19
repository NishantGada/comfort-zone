package com.comfortzone;

import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;

/** Runs the whole backend against its own schema, so tests never touch development data. */
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:postgresql://localhost:5433/comfort_zone?currentSchema=comfort_zone_test",
        "spring.flyway.default-schema=comfort_zone_test",
        "comfortzone.auth.token-secret=only-for-tests-only-for-tests-only-for-tests",
        "comfortzone.company.email=" + TestApi.COMPANY_EMAIL,
        "comfortzone.company.password=" + TestApi.COMPANY_PASSWORD,
        "comfortzone.photos.directory=target/test-photos"
})
@AutoConfigureMockMvc
@Import(TestApi.class)
@interface ApiTest {
}
