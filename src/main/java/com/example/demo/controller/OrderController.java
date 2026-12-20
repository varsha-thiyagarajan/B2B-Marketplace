
package com.example.demo.controller;

import com.example.demo.request.OrderRequest;
import com.example.demo.response.OrderResponse;
import com.example.demo.service.OrderService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // PLACE AN ORDER
    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @RequestBody OrderRequest request,
            Authentication authentication
    ) {

        // Get logged-in buyer's email from JWT authentication
        String email = authentication.getName();

        // Call OrderService to create the order
        OrderResponse orderResponse =
                orderService.createOrder(request, email);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(orderResponse);
    }
    // GET ALL ORDERS OF LOGGED-IN BUYER
    @GetMapping
    public ResponseEntity<List<OrderResponse>> getBuyerOrders(
            Authentication authentication
    ) {

        String email = authentication.getName();

        List<OrderResponse> orders =
                orderService.getBuyerOrders(email);

        return ResponseEntity.ok(orders);
    }

}
