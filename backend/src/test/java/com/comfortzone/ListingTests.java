package com.comfortzone;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/** Follows a listing from submission, through verification, to being found and rated. */
@ApiTest
class ListingTests {

    private static final ListingJson PARK = ListingJson.at("Park toilet", 10, 10);

    @Autowired
    private TestApi api;
    private String contributor;
    private String stranger;
    private String company;

    @BeforeEach
    void signIn() throws Exception {
        contributor = api.register("Asha");
        stranger = api.register("Ben");
        company = api.signInAsCompany();
    }

    @Test
    void staysHiddenUntilTheCompanyApprovesIt() throws Exception {
        String id = api.submit(contributor, PARK);

        api.getJson("/api/toilets/" + id, null).andExpect(status().isNotFound());
        api.getJson("/api/toilets/" + id, stranger).andExpect(status().isNotFound());
        api.getJson("/api/toilets/" + id + "/ratings", null).andExpect(status().isNotFound());
        api.getJson("/api/toilets/" + id, contributor)
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.mine").value(true))
                .andExpect(jsonPath("$.myRating.stars").value(4))
                .andExpect(jsonPath("$.submittedByName").value(nullValue()));
        api.getJson("/api/toilets/" + id, company).andExpect(jsonPath("$.submittedByName").value("Asha Tester"));

        api.approve(id);

        api.getJson("/api/toilets/" + id, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.details.feeNote").value(nullValue()))
                .andExpect(jsonPath("$.features", hasSize(2)))
                .andExpect(jsonPath("$.photos", hasSize(1)));
    }

    @Test
    void onlyTheCompanyCanVerify() throws Exception {
        String id = api.submit(contributor, PARK);
        String approve = "/api/verification/toilets/" + id + "/approve";

        api.postJson(approve, contributor, "{\"version\": 1}").andExpect(status().isForbidden());
        api.postJson(approve, null, "{\"version\": 1}").andExpect(status().isUnauthorized());
        api.getJson("/api/verification/toilets", contributor).andExpect(status().isForbidden());
        api.getJson("/api/verification/toilets", company)
                .andExpect(jsonPath("$[?(@.id == '" + id + "')]", hasSize(1)));
    }

    @Test
    void rejectedListingCanBeFixedAndSentAgain() throws Exception {
        String id = api.submit(contributor, PARK);
        String url = "/api/toilets/" + id;
        int seenVersion = api.version(id, company);
        api.postJson("/api/verification/toilets/" + id + "/reject", company,
                "{\"version\": %d, \"reason\": \"Photo is too dark\"}".formatted(seenVersion))
                .andExpect(status().isNoContent());
        api.getJson(url, contributor).andExpect(jsonPath("$.rejectionReason").value("Photo is too dark"));

        String edited = PARK.withName("Park toilet, north gate").withPhoto(api.uploadPhoto(contributor)).toString();
        api.putJson(url, stranger, edited).andExpect(status().isNotFound());
        api.putJson(url, contributor, edited)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.photos", hasSize(1)))
                .andExpect(jsonPath("$.ratingCount").value(1));

        // A reviewer who still has the old version open must not approve the new one by accident.
        api.postJson("/api/verification/toilets/" + id + "/approve", company,
                "{\"version\": %d}".formatted(seenVersion)).andExpect(status().isConflict());
        api.approve(id);
        api.putJson(url, contributor, edited).andExpect(status().isConflict());
    }

    @Test
    void ratingsAreAveragedAndEachPersonCountsOnce() throws Exception {
        String id = api.submit(contributor, PARK);
        String rating = "/api/toilets/" + id + "/rating";
        api.putJson(rating, stranger, "{\"stars\": 1}").andExpect(status().isNotFound());
        api.approve(id);

        api.putJson(rating, null, "{\"stars\": 1}").andExpect(status().isUnauthorized());
        api.putJson(rating, stranger, "{\"stars\": 6}").andExpect(status().isBadRequest());
        api.putJson(rating, stranger, "{\"stars\": 5}").andExpect(status().isNoContent());
        api.putJson(rating, stranger, "{\"stars\": 1, \"comment\": \" No soap \"}").andExpect(status().isNoContent());

        api.getJson("/api/toilets/" + id, stranger)
                .andExpect(jsonPath("$.ratingAverage").value(2.5))
                .andExpect(jsonPath("$.ratingCount").value(2))
                .andExpect(jsonPath("$.myRating.stars").value(1))
                .andExpect(jsonPath("$.myRating.comment").value("No soap"));
        api.getJson("/api/toilets/" + id + "/ratings", null)
                .andExpect(jsonPath("$[0].comment").value("No soap"))
                .andExpect(jsonPath("$[0].authorName").value("Ben"));
    }

    @Test
    void photosMustBelongToTheContributorAndBeUnused() throws Exception {
        String someoneElses = api.uploadPhoto(stranger);
        api.postJson("/api/toilets", contributor, PARK.withPhoto(someoneElses).toString())
                .andExpect(status().isBadRequest());

        String own = api.uploadPhoto(contributor);
        api.postJson("/api/toilets", contributor, PARK.withPhoto(own).toString()).andExpect(status().isCreated());
        api.postJson("/api/toilets", contributor, PARK.withPhoto(own).toString()).andExpect(status().isBadRequest());
        api.getJson("/api/photos/" + own, null).andExpect(status().isOk()).andExpect(content().contentType("image/jpeg"));
    }
}
