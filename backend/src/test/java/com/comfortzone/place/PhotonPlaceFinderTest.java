package com.comfortzone.place;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import com.comfortzone.common.UnavailableException;

/** Uses a pretend Photon server, so the test needs no internet. */
class PhotonPlaceFinderTest {

    private final RestClient.Builder builder = RestClient.builder().baseUrl("https://photon.example");
    private final MockRestServiceServer photon = MockRestServiceServer.bindTo(builder).build();
    private final PlaceFinder finder = new PhotonPlaceFinder(builder);

    @Test
    void describesLandmarksAndPlainAddresses() {
        photon.expect(queryParam("q", "gate%20%26%20arch")).andRespond(withSuccess("""
                {"features": [
                  {"geometry": {"coordinates": [72.83, 18.92]},
                   "properties": {"name": "Gateway of India", "street": "Apollo Bandar", "city": "Mumbai",
                                  "state": "Maharashtra", "country": "India", "osm_id": 1}},
                  {"geometry": {"coordinates": [2.35, 48.85]},
                   "properties": {"housenumber": "5", "street": "Rue de Rivoli", "city": "Paris", "country": "France"}},
                  {"geometry": {"coordinates": [2.35, 48.86]},
                   "properties": {"name": "Paris", "city": "Paris", "country": "France"}}
                ]}""", MediaType.APPLICATION_JSON));

        assertThat(finder.find("gate & arch")).containsExactly(
                new Place("Gateway of India", "Apollo Bandar, Mumbai, Maharashtra, India", 18.92, 72.83),
                new Place("5 Rue de Rivoli", "Paris, France", 48.85, 2.35),
                new Place("Paris", "France", 48.86, 2.35));
    }

    @Test
    void saysSoWhenTheServiceIsDown() {
        photon.expect(queryParam("q", "anywhere")).andRespond(withServerError());

        assertThatThrownBy(() -> finder.find("anywhere")).isInstanceOf(UnavailableException.class);
    }
}
