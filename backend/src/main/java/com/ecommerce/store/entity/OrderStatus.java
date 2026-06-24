package com.ecommerce.store.entity;

/**
 * Lifecycle states of an {@link Order}.
 * Stored as a STRING in MySQL (see @Enumerated on Order#status) so the
 * column stays human-readable and resilient to enum re-ordering.
 */
public enum OrderStatus {
    PENDING,
    CONFIRMED,
    SHIPPED,
    DELIVERED,
    CANCELLED
}
