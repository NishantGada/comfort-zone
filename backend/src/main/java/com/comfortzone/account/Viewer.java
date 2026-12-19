package com.comfortzone.account;

import java.util.UUID;

/** Who is making the request. {@code accountId} is null for someone who is not signed in. */
public record Viewer(UUID accountId, boolean isCompany) {

    public static final Viewer ANONYMOUS = new Viewer(null, false);

    public boolean is(Account account) {
        return account.getId().equals(accountId);
    }
}
