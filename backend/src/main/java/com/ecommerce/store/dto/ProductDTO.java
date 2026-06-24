package com.ecommerce.store.dto;

import lombok.*;

import java.math.BigDecimal;

/**
 * Outbound shape for a product. Flattens category into id + name
 * so the frontend never has to chase a nested object graph.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDTO {

    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private String imageUrl;
    private Long categoryId;
    private String categoryName;
}
