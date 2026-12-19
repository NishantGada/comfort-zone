package com.comfortzone.toilet;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.comfortzone.account.Viewer;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class ToiletController {

    private final ToiletService toiletService;

    public ToiletController(ToiletService toiletService) {
        this.toiletService = toiletService;
    }

    @GetMapping("/toilets")
    List<ToiletSummary> search(@Valid SearchCriteria criteria) {
        return toiletService.search(criteria);
    }

    @GetMapping("/toilets/{id}")
    ToiletResponse get(@PathVariable UUID id, Viewer viewer) {
        return toiletService.get(id, viewer);
    }

    @PostMapping("/toilets")
    @ResponseStatus(HttpStatus.CREATED)
    ToiletResponse submit(@Valid @RequestBody ToiletRequest request, Viewer viewer) {
        return toiletService.submit(request, viewer);
    }

    @PutMapping("/toilets/{id}")
    ToiletResponse resubmit(@PathVariable UUID id, @Valid @RequestBody ToiletRequest request, Viewer viewer) {
        return toiletService.resubmit(id, request, viewer);
    }

    @GetMapping("/me/toilets")
    List<ToiletSummary> mine(Viewer viewer) {
        return toiletService.findMine(viewer);
    }
}
