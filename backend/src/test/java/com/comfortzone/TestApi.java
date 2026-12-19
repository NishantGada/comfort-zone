package com.comfortzone;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;

import javax.imageio.ImageIO;

import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;

/** Short helpers for calling the API the way the app does. */
class TestApi {

    static final String COMPANY_EMAIL = "company@example.com";
    static final String COMPANY_PASSWORD = "company-password";

    private final MockMvc mvc;

    TestApi(MockMvc mvc) {
        this.mvc = mvc;
    }

    String register(String name) throws Exception {
        String email = name.toLowerCase() + "-" + System.nanoTime() + "@example.com";
        return read(postJson("/api/auth/register", null, """
                {"name": "%s Tester", "email": "%s", "password": "long-enough"}""".formatted(name, email)), "$.token");
    }

    String signInAsCompany() throws Exception {
        return read(postJson("/api/auth/login", null, """
                {"email": "%s", "password": "%s"}""".formatted(COMPANY_EMAIL, COMPANY_PASSWORD)), "$.token");
    }

    String uploadPhoto(String token) throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "a.png", "image/png", png(40, 30));
        return read(mvc.perform(multipart("/api/photos").file(file).header("Authorization", "Bearer " + token)), "$.id");
    }

    /** Submits a listing and returns its id. */
    String submit(String token, ListingJson listing) throws Exception {
        return read(postJson("/api/toilets", token, listing.withPhoto(uploadPhoto(token)).toString()), "$.id");
    }

    String submitAndApprove(String token, ListingJson listing) throws Exception {
        String id = submit(token, listing);
        approve(id);
        return id;
    }

    void approve(String id) throws Exception {
        String company = signInAsCompany();
        postJson("/api/verification/toilets/" + id + "/approve", company,
                "{\"version\": %d}".formatted(version(id, company)));
    }

    int version(String id, String token) throws Exception {
        return read(getJson("/api/toilets/" + id, token), "$.version");
    }

    ResultActions getJson(String url, String token) throws Exception {
        return send(get(url), token, null);
    }

    ResultActions postJson(String url, String token, String body) throws Exception {
        return send(post(url), token, body);
    }

    ResultActions putJson(String url, String token, String body) throws Exception {
        return send(put(url), token, body);
    }

    private ResultActions send(AbstractMockHttpServletRequestBuilder<?> request, String token, String body)
            throws Exception {
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        if (body != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(body);
        }
        return mvc.perform(request);
    }

    static <T> T read(ResultActions result, String path) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), path);
    }

    static byte[] png(int width, int height) throws Exception {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB), "png", output);
        return output.toByteArray();
    }
}
