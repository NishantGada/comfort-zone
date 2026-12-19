package com.comfortzone.place;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.comfortzone.common.UnavailableException;

/** Uses Photon, a free place search built on OpenStreetMap data. */
@Component
public class PhotonPlaceFinder implements PlaceFinder {

    /** As many as fit above the phone's keyboard. */
    private static final int MAX_RESULTS = 4;
    private static final Duration TIMEOUT = Duration.ofSeconds(5);

    /** The parts of Photon's GeoJSON answer that we use. */
    record Answer(List<Feature> features) {
    }

    record Feature(Geometry geometry, Properties properties) {
    }

    /** GeoJSON puts longitude before latitude. */
    record Geometry(List<Double> coordinates) {
    }

    record Properties(String name, String housenumber, String street, String district, String city, String state,
            String country) {
    }

    private final RestClient client;

    @Autowired
    public PhotonPlaceFinder(@Value("${comfortzone.places.url}") String url) {
        this(RestClient.builder().baseUrl(url).requestFactory(requestFactory()));
    }

    PhotonPlaceFinder(RestClient.Builder builder) {
        this.client = builder.defaultHeader(HttpHeaders.USER_AGENT, "ComfortZone").build();
    }

    private static JdkClientHttpRequestFactory requestFactory() {
        JdkClientHttpRequestFactory factory =
                new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(TIMEOUT).build());
        factory.setReadTimeout(TIMEOUT);
        return factory;
    }

    @Override
    public List<Place> find(String text) {
        try {
            Answer answer = client.get()
                    .uri("/api/?q={text}&limit={limit}&lang=en", text, MAX_RESULTS)
                    .retrieve()
                    .body(Answer.class);
            // Two entries that read the same would be impossible to choose between.
            Set<String> seen = new HashSet<>();
            return answer.features().stream()
                    .map(this::toPlace)
                    .filter(place -> seen.add(place.name() + "|" + place.detail()))
                    .toList();
        } catch (RestClientException e) {
            throw new UnavailableException("Place search isn't working right now. Please try again soon.", e);
        }
    }

    private Place toPlace(Feature feature) {
        Properties found = feature.properties();
        String street = join(" ", found.housenumber(), found.street());
        // A plain address has no name of its own.
        String name = Stream.of(found.name(), street, found.city(), found.country())
                .filter(part -> part != null && !part.isEmpty())
                .findFirst().orElse("Unnamed place");
        String area = found.city() != null ? found.city() : found.district();
        String detail = join(", ", street.equals(name) ? null : street, Objects.equals(area, name) ? null : area,
                found.state(), found.country());
        List<Double> coordinates = feature.geometry().coordinates();
        return new Place(name, detail, coordinates.get(1), coordinates.get(0));
    }

    private static String join(String separator, String... parts) {
        return Stream.of(parts).filter(part -> part != null && !part.isEmpty()).distinct()
                .collect(Collectors.joining(separator));
    }
}
