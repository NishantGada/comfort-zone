package com.comfortzone.photo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import javax.imageio.ImageIO;

import org.junit.jupiter.api.Test;

import com.comfortzone.common.InvalidRequestException;

class ImageSanitizerTest {

    private final ImageSanitizer sanitizer = new ImageSanitizer();

    @Test
    void shrinksLargePhotosAndKeepsTheirShape() throws Exception {
        ByteArrayOutputStream upload = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(3200, 1600, BufferedImage.TYPE_INT_ARGB), "png", upload);

        BufferedImage result = ImageIO.read(new ByteArrayInputStream(sanitizer.toCleanJpeg(upload.toByteArray())));

        assertThat(result.getWidth()).isEqualTo(1600);
        assertThat(result.getHeight()).isEqualTo(800);
    }

    @Test
    void refusesFilesThatAreNotImages() {
        assertThatThrownBy(() -> sanitizer.toCleanJpeg("<script>".getBytes()))
                .isInstanceOf(InvalidRequestException.class);
    }
}
