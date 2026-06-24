package com.ecommerce.store.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

/**
 * Used both as the response shape for GET /api/categories
 * and as the request body for POST /api/categories.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryDTO {

    private Long id;

    @NotBlank(message = "Category name is required")
    private String name;
}
