package com.ecommerce.store.exception;

/**
 * Thrown by the order placement transaction when a requested quantity
 * exceeds available stock for a product.
 * Mapped to HTTP 409 (Conflict) by {@link GlobalExceptionHandler}.
 *
 * Extending RuntimeException (unchecked) ensures that when this is thrown
 * mid-loop inside the @Transactional placeOrder() method, Spring's
 * transaction manager rolls back every stock decrement already applied
 * in that same order request.
 */
public class InsufficientStockException extends RuntimeException {

    public InsufficientStockException(String message) {
        super(message);
    }
}
