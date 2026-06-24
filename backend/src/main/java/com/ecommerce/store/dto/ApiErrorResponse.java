package com.ecommerce.store.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Uniform JSON error envelope returned by {@link com.ecommerce.store.exception.GlobalExceptionHandler}
 * so the frontend can rely on one shape regardless of which exception fired.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApiErrorResponse {

    private LocalDateTime timestamp;
    private int status;
    private String error;
    private String message;
    private String path;

    /** Populated only for validation failures: fieldName -> message. */
    private Map<String, String> fieldErrors;
}
