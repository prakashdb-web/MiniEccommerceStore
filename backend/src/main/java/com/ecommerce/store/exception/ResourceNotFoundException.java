package com.ecommerce.store.exception;

/**
 * Thrown when a lookup by id (Product, Category, Order) finds nothing.
 * Mapped to HTTP 404 by {@link GlobalExceptionHandler}.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
