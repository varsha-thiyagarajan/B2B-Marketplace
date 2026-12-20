package com.example.demo.response;

import com.example.demo.entity.OrderStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class OrderResponse {

    private Long id;
    private String orderNumber;

    private BigDecimal totalAmount;
    private OrderStatus orderStatus;

    private String recipientName;
    private String mobileNumber;
    private String houseBuildingNumber;
    private String streetArea;
    private String city;
    private String state;
    private String pinCode;
    private String landmark;

    private String paymentMethod;
    private String paymentStatus;

    private LocalDateTime createdAt;

    private List<OrderItemResponse> items;
}