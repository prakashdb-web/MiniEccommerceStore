package com.ecommerce.store.dto;

import lombok.*;

import java.math.BigDecimal;

/**
 * Outbound shape for a single line within an {@link OrderResponseDTO}.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItemResponseDTO {

    private Long productId;
    private String productName;
    private Integer quantity;
    private BigDecimal price;
    private BigDecimal subtotal;
}
