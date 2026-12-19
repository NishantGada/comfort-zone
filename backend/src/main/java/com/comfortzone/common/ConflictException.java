package com.comfortzone.common;

/** The request was valid, but the current state does not allow it. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
