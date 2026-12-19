package com.comfortzone.photo;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import org.springframework.stereotype.Component;

import com.comfortzone.common.InvalidRequestException;

/**
 * Redraws every upload as a fresh JPEG. This proves the file really is an image, keeps it small,
 * and drops hidden metadata such as the photographer's GPS position.
 */
@Component
public class ImageSanitizer {

    private static final int MAX_SIDE = 1600;
    /** Stops small files that unpack into enormous images. */
    private static final long MAX_PIXELS = 50_000_000;

    public byte[] toCleanJpeg(byte[] upload) {
        try {
            return writeJpeg(redraw(read(upload)));
        } catch (IOException | RuntimeException e) {
            throw new InvalidRequestException("This file isn't a photo we can read. Use a JPEG or PNG.");
        }
    }

    private BufferedImage read(byte[] upload) throws IOException {
        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(upload))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new IOException("Unknown image format");
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(input);
                if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
                    throw new IOException("Image is too large");
                }
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        }
    }

    private BufferedImage redraw(BufferedImage original) {
        double scale = Math.min(1, (double) MAX_SIDE / Math.max(original.getWidth(), original.getHeight()));
        int width = Math.max(1, (int) Math.round(original.getWidth() * scale));
        int height = Math.max(1, (int) Math.round(original.getHeight() * scale));

        BufferedImage result = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = result.createGraphics();
        graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        // JPEG has no transparency, so see-through areas become white.
        graphics.drawImage(original, 0, 0, width, height, Color.WHITE, null);
        graphics.dispose();
        return result;
    }

    private byte[] writeJpeg(BufferedImage image) throws IOException {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        ImageIO.write(image, "jpg", output);
        return output.toByteArray();
    }
}
