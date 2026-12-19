package com.comfortzone.place;

import java.util.List;

/** Looks up places by name or address. Implement this to use a different map provider. */
public interface PlaceFinder {

    /** Returns the best matches first, or an empty list if there are none. */
    List<Place> find(String text);
}
