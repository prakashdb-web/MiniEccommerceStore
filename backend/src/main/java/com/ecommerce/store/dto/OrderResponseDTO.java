package com.ecommerce.store.dto;

import com.ecommerce.store.entity.OrderStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Outbound shape returned by POST /api/orders and GET /api/orders/{id}.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponseDTO {

    private Long id;
    private LocalDateTime orderDate;
    private BigDecimal totalAmount;
    private OrderStatus status;
    private String customerName;
    private String customerEmail;
    private String shippingAddress;
    private List<OrderItemResponseDTO> items;
}
