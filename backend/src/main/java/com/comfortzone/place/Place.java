package com.comfortzone.place;

/**
 * Somewhere on the map that people know by name.
 *
 * @param detail tells places with the same name apart, such as "Euston Road, London, United Kingdom"
 */
public record Place(String name, String detail, double latitude, double longitude) {
}
