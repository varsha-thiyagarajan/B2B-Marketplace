package com.example.demo.repository;
import com.example.demo.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderItemRepository
        extends JpaRepository<OrderItem, Long> {

    // Get all products belonging to one order
    List<OrderItem> findByOrderId(Long orderId);

    // Get all ordered products belonging to a seller
    List<OrderItem> findBySellerIdOrderByCreatedAtDesc(Long sellerId);

    // Get products belonging to a particular order and seller
    List<OrderItem> findByOrderIdAndSellerId(
            Long orderId,
            Long sellerId
    );
}