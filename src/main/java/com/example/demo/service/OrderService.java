
package com.example.demo.service;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import com.example.demo.request.OrderRequest;
import com.example.demo.response.OrderResponse;
import com.example.demo.response.OrderItemResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final UserRepository userRepository;
    private final BuyerProfileRepository buyerProfileRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public OrderService(
            UserRepository userRepository,
            BuyerProfileRepository buyerProfileRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository
    ) {
        this.userRepository = userRepository;
        this.buyerProfileRepository = buyerProfileRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    // STEP 1: Find buyer using email
    private User getBuyerByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    // STEP 2: Get buyer's saved delivery address
    private BuyerProfile getBuyerAddress(User buyer) {
        return buyerProfileRepository.findByUser(buyer)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Please add your delivery address before placing an order"
                        ));
    }

    // STEP 3: Get buyer's cart
    private List<CartItem> getBuyerCart(User buyer) {
        List<CartItem> cartItems =
                cartItemRepository.findByBuyer(buyer);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Your cart is empty");
        }

        return cartItems;
    }

    // STEP 4: Validate product and lock its database row
    private Product validateProduct(CartItem cartItem) {

        Long productId = cartItem.getProduct().getId();

        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found: " + productId
                        ));

        Integer requestedQuantity = cartItem.getQuantity();

        if (requestedQuantity == null || requestedQuantity <= 0) {
            throw new RuntimeException("Invalid cart quantity");
        }

        if (requestedQuantity < product.getMinimumOrderQuantity()) {
            throw new RuntimeException(
                    product.getName()
                            + " requires a minimum order quantity of "
                            + product.getMinimumOrderQuantity()
            );
        }

        if (requestedQuantity > product.getQuantity()) {
            throw new RuntimeException(
                    "Insufficient stock for product: " + product.getName()
            );
        }

        return product;
    }

    // Calculate one product's subtotal
    private BigDecimal calculateSubtotal(
            Product product,
            Integer quantity
    ) {
        return product.getPrice()
                .multiply(BigDecimal.valueOf(quantity));
    }

    // Holds the validated product and its calculated subtotal
    private record PreparedCartItem(
            CartItem cartItem,
            Product product,
            BigDecimal subtotal
    ) {}

    // STEP 5: Validate all cart products and calculate total
    private List<PreparedCartItem> prepareCartItems(
            List<CartItem> cartItems
    ) {
        List<PreparedCartItem> preparedItems = new ArrayList<>();

        for (CartItem cartItem : cartItems) {

            Product product = validateProduct(cartItem);

            BigDecimal subtotal = calculateSubtotal(
                    product,
                    cartItem.getQuantity()
            );

            preparedItems.add(
                    new PreparedCartItem(cartItem, product, subtotal)
            );
        }

        return preparedItems;
    }

    // Calculate total from already validated products
    private BigDecimal calculateOrderTotal(
            List<PreparedCartItem> preparedItems
    ) {
        BigDecimal total = BigDecimal.ZERO;

        for (PreparedCartItem item : preparedItems) {
            total = total.add(item.subtotal());
        }

        return total;
    }

    // STEP 6: Create main Order object
    private Order createOrderObject(
            User buyer,
            BuyerProfile profile,
            BigDecimal totalAmount,
            OrderRequest request
    ) {
        Order order = new Order();

        order.setOrderNumber(
                "ORD-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase()
        );

        order.setBuyer(buyer);
        order.setTotalAmount(totalAmount);
        order.setOrderStatus(OrderStatus.PENDING);

        order.setPaymentMethod(request.getPaymentMethod());
        order.setPaymentStatus("PENDING");

        // Copy delivery address into the order
        order.setRecipientName(profile.getRecipientName());
        order.setMobileNumber(profile.getMobileNumber());
        order.setHouseBuildingNumber(profile.getHouseBuildingNumber());
        order.setStreetArea(profile.getStreetArea());
        order.setCity(profile.getCity());
        order.setState(profile.getState());
        order.setPinCode(profile.getPinCode());
        order.setLandmark(profile.getLandmark());

        return order;
    }

    // STEP 7: Create individual OrderItem records
    private List<OrderItem> createOrderItems(
            Order order,
            List<PreparedCartItem> preparedItems
    ) {
        List<OrderItem> orderItems = new ArrayList<>();
        for (PreparedCartItem item : preparedItems) {
            CartItem cartItem = item.cartItem();
            Product product = item.product();
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setSeller(product.getSeller());
            orderItem.setProductName(product.getName());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setSubtotal(item.subtotal());
            orderItem.setImageUrl(product.getImageUrl());
            orderItem.setItemStatus(OrderStatus.PENDING);
            orderItems.add(orderItem);
        }
        return orderItems;
    }
    // STEP 8: Reduce product stock
    private void updateProductStock(
            List<PreparedCartItem> preparedItems
    ) {
        for (PreparedCartItem item : preparedItems) {

            Product product = item.product();

            int remainingStock =
                    product.getQuantity() - item.cartItem().getQuantity();

            product.setQuantity(remainingStock);
        }
    }

    // STEP 9: Convert saved order into response
    private OrderResponse buildOrderResponse(
            Order order,
            List<OrderItem> orderItems
    ) {
        List<OrderItemResponse> itemResponses = new ArrayList<>();

        for (OrderItem item : orderItems) {

            OrderItemResponse itemResponse =
                    OrderItemResponse.builder()
                            .id(item.getId())
                            .productId(item.getProduct().getId())
                            .sellerId(item.getSeller().getId())
                            .productName(item.getProductName())
                            .imageUrl(item.getImageUrl())
                            .unitPrice(item.getUnitPrice())
                            .quantity(item.getQuantity())
                            .subtotal(item.getSubtotal())
                            .itemStatus(item.getItemStatus())
                            .build();

            itemResponses.add(itemResponse);
        }

        return OrderResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .totalAmount(order.getTotalAmount())
                .orderStatus(order.getOrderStatus())
                .recipientName(order.getRecipientName())
                .mobileNumber(order.getMobileNumber())
                .houseBuildingNumber(order.getHouseBuildingNumber())
                .streetArea(order.getStreetArea())
                .city(order.getCity())
                .state(order.getState())
                .pinCode(order.getPinCode())
                .landmark(order.getLandmark())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .createdAt(order.getCreatedAt())
                .items(itemResponses)
                .build();
    }

    // MAIN METHOD: Place an order
    @Transactional
    public OrderResponse createOrder(
            OrderRequest request,
            String email
    ) {

        // STEP 1: Find logged-in buyer
        User buyer = getBuyerByEmail(email);

        // STEP 2: Get saved delivery address
        BuyerProfile profile = getBuyerAddress(buyer);

        // STEP 3: Get cart items
        List<CartItem> cartItems = getBuyerCart(buyer);

        // STEP 4: Validate products and calculate subtotals
        List<PreparedCartItem> preparedItems =
                prepareCartItems(cartItems);

        // STEP 5: Calculate complete order total
        BigDecimal totalAmount =
                calculateOrderTotal(preparedItems);

        // STEP 6: Create main order
        Order order = createOrderObject(
                buyer,
                profile,
                totalAmount,
                request
        );

        // STEP 7: Save main order
        Order savedOrder = orderRepository.save(order);
        // STEP 8: Create and save order items
        List<OrderItem> orderItems =
                createOrderItems(savedOrder, preparedItems);
        List<OrderItem> savedOrderItems =
                orderItemRepository.saveAll(orderItems);
        // STEP 9: Reduce product stock
        updateProductStock(preparedItems);
        // STEP 10: Clear buyer's cart
        cartItemRepository.deleteAll(cartItems);
        // STEP 11: Return order details
        return buildOrderResponse(savedOrder, savedOrderItems);
    }
    public List<OrderResponse> getBuyerOrders(String email )
    {
        User buyer=getBuyerByEmail(email);
        List<Order> orders=orderRepository.findByBuyerIdOrderByCreatedAtDesc(buyer.getId());
        List<OrderResponse> responses = new ArrayList<>();
        for (Order order : orders) {

            // Get all products belonging to this order
            List<OrderItem> orderItems =
                    orderItemRepository.findByOrderId(order.getId());

            // Convert order and its items into response
            OrderResponse response =
                    buildOrderResponse(order, orderItems);

            responses.add(response);
        }
     return responses;
    }
}
