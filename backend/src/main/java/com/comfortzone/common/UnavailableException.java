package com.comfortzone.common;

/** Another service that we depend on is not answering. */
public class UnavailableException extends RuntimeException {

    public UnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
