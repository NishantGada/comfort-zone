package com.comfortzone.place;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.constraints.Size;

/** Goes through our server so that people's searches are not sent from their own phones to the map provider. */
@RestController
@RequestMapping("/api/places")
public class PlaceController {

    private final PlaceFinder placeFinder;

    public PlaceController(PlaceFinder placeFinder) {
        this.placeFinder = placeFinder;
    }

    @GetMapping
    List<Place> find(@RequestParam @Size(min = 2, max = 200) String text) {
        return placeFinder.find(text.strip());
    }
}
