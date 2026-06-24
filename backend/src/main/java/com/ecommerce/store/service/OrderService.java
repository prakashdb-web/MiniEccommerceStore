package com.ecommerce.store.service;

import com.ecommerce.store.dto.OrderRequestDTO;
import com.ecommerce.store.dto.OrderResponseDTO;

import java.util.List;

public interface OrderService {

    /**
     * Places an order: validates stock for every line, decrements it,
     * computes the total, and persists the Order + OrderItems atomically.
     */
    OrderResponseDTO placeOrder(OrderRequestDTO request);

    OrderResponseDTO getOrderById(Long id);

    List<OrderResponseDTO> getAllOrders();
}
