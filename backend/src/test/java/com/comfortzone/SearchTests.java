package com.comfortzone;

import static org.hamcrest.Matchers.closeTo;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

@ApiTest
class SearchTests {

    @Autowired
    private TestApi api;
    @Autowired
    private JdbcTemplate jdbc;
    private String contributor;

    @BeforeEach
    void startWithNoListings() throws Exception {
        jdbc.execute("delete from comfort_zone_test.photos");
        jdbc.execute("delete from comfort_zone_test.toilets");
        contributor = api.register("Asha");
    }

    @Test
    void findsToiletsInsideTheRadiusClosestFirst() throws Exception {
        // One degree of latitude is about 111.2 km.
        api.submitAndApprove(contributor, ListingJson.at("Four km away", 50.036, 8));
        api.submitAndApprove(contributor, ListingJson.at("Half a km away", 50.0045, 8));
        api.submit(contributor, ListingJson.at("Not verified yet", 50, 8));

        api.getJson(near(50, 8, 1), null)
                .andExpect(jsonPath("$[*].name", contains("Half a km away")))
                .andExpect(jsonPath("$[0].distanceKm", closeTo(0.5, 0.01)));
        api.getJson(near(50, 8, 5), null)
                .andExpect(jsonPath("$[*].name", contains("Half a km away", "Four km away")));
    }

    @Test
    void includesToiletsOnTheEdgeInEveryDirection() throws Exception {
        // 9.9 km north, south, east and west of a point far from the equator.
        double north = 9.9 / 111.195;
        double east = north / Math.cos(Math.toRadians(65));
        api.submitAndApprove(contributor, ListingJson.at("North", 65 + north, 20));
        api.submitAndApprove(contributor, ListingJson.at("South", 65 - north, 20));
        api.submitAndApprove(contributor, ListingJson.at("East", 65, 20 + east));
        api.submitAndApprove(contributor, ListingJson.at("West", 65, 20 - east));

        api.getJson(near(65, 20, 10), null).andExpect(jsonPath("$", hasSize(4)));
    }

    @Test
    void worksAcrossThe180DegreeLine() throws Exception {
        api.submitAndApprove(contributor, ListingJson.at("Other side", -17, -179.99));

        api.getJson(near(-17, 179.99, 5), null).andExpect(jsonPath("$[*].name", contains("Other side")));
    }

    @Test
    void combinesTextAndFilters() throws Exception {
        api.submitAndApprove(contributor, ListingJson.at("Station 100% clean", 50, 8));
        api.submitAndApprove(contributor, ListingJson.at("Station paid", 50, 8).withPaid(true));
        String nearby = near(50, 8, 1);

        api.getJson(nearby + "&text=STATION", null).andExpect(jsonPath("$", hasSize(2)));
        api.getJson(nearby + "&text=100%", null).andExpect(jsonPath("$", hasSize(1)));
        api.getJson(nearby + "&text=_", null).andExpect(jsonPath("$", empty()));
        api.getJson(nearby + "&paid=true", null).andExpect(jsonPath("$[*].name", contains("Station paid")));
        api.getJson(nearby + "&guarded=true&safeForWomen=true&size=MEDIUM&minRating=4&features=SOAP,WOMENS_SECTION", null)
                .andExpect(jsonPath("$", hasSize(2)));
        api.getJson(nearby + "&features=SOAP,WHEELCHAIR_ACCESS", null).andExpect(jsonPath("$", empty()));
        api.getJson(nearby + "&minRating=5", null).andExpect(jsonPath("$", empty()));
    }

    @Test
    void rejectsImpossiblePlacesAndRadii() throws Exception {
        api.getJson(near(91, 8, 1), null).andExpect(status().isBadRequest());
        api.getJson(near(50, 8, 500), null).andExpect(status().isBadRequest());
        api.getJson("/api/toilets", null).andExpect(status().isBadRequest());
    }

    private String near(double latitude, double longitude, double radiusKm) {
        return "/api/toilets?latitude=%s&longitude=%s&radiusKm=%s".formatted(latitude, longitude, radiusKm);
    }
}
