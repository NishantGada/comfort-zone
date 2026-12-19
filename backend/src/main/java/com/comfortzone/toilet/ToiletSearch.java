package com.comfortzone.toilet;

import java.util.List;

public interface ToiletSearch {

    /** Finds approved toilets that match, closest first. */
    List<NearbyToilet> search(SearchCriteria criteria, int limit);
}
