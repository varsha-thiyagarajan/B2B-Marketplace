package com.example.demo.repository;

import com.example.demo.entity.CartItem;
import com.example.demo.entity.Product;
import com.example.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends
        JpaRepository<CartItem,Long> {

    List<CartItem> findByBuyer(User buyer);
    Optional<CartItem> findByBuyerAndProduct(
            User buyer,
            Product product
    );

}
