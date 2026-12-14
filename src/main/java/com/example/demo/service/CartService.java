
package com.example.demo.service;

import com.example.demo.entity.CartItem;
import com.example.demo.entity.Product;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.repository.CartItemRepository;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.request.AddToCartRequest;
import com.example.demo.response.CartItemResponse;
import com.example.demo.response.CartResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CartItemRepository cartItemRepository;

    public CartService(
            UserRepository userRepository,
            ProductRepository productRepository,
            CartItemRepository cartItemRepository) {

        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.cartItemRepository = cartItemRepository;
    }
    public CartItem updateCartQuantity(
            Long productId,
            Integer newQuantity,
            String email) {

        // 1. Validate quantity
        if (newQuantity == null || newQuantity <= 0) {
            throw new RuntimeException(
                    "Quantity must be greater than zero");
        }

        // 2. Find buyer
        User buyer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Buyer not found"));

        // 3. Find product
        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        // 4. Check minimum order quantity
        if (newQuantity < product.getMinimumOrderQuantity()) {
            throw new RuntimeException(
                    "Quantity cannot be less than minimum order quantity: "
                            + product.getMinimumOrderQuantity());
        }

        // 5. Check available stock
        if (newQuantity > product.getQuantity()) {
            throw new RuntimeException(
                    "Requested quantity exceeds available stock");
        }

        // 6. Find existing cart item
        CartItem cartItem = cartItemRepository
                .findByBuyerAndProduct(buyer, product)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product is not available in your cart"));

        // 7. Update quantity
        cartItem.setQuantity(newQuantity);

        return cartItemRepository.save(cartItem);
    }
    public void clearCart(String email) {

        // 1. Find buyer
        User buyer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Buyer not found"));

        // 2. Get all cart items belonging to buyer
        List<CartItem> cartItems =
                cartItemRepository.findByBuyer(buyer);

        // 3. Delete all cart items
        cartItemRepository.deleteAll(cartItems);
    }
    // VIEW CART
    @Transactional(readOnly = true)
    public CartResponse getCart(String email) {

        // 1. Find buyer
        User buyer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Buyer not found"));

        // 2. Get buyer's cart items
        List<CartItem> cartItems =
                cartItemRepository.findByBuyer(buyer);

        // 3. Convert entities into response DTOs
        List<CartItemResponse> items = cartItems.stream()
                .map(item -> {

                    Product product = item.getProduct();

                    BigDecimal subtotal = product.getPrice()
                            .multiply(BigDecimal.valueOf(
                                    item.getQuantity()));

                    return CartItemResponse.builder()
                            .cartItemId(item.getId())
                            .productId(product.getId())
                            .productName(product.getName())
                            .imageUrl(product.getImageUrl())
                            .price(product.getPrice())
                            .quantity(item.getQuantity())
                            .minimumOrderQuantity(
                                    product.getMinimumOrderQuantity())
                            .subtotal(subtotal)
                            .build();
                })
                .toList();

        // 4. Calculate total quantity
        int totalQuantity = cartItems.stream()
                .mapToInt(CartItem::getQuantity)
                .sum();

        // 5. Calculate total amount
        BigDecimal totalAmount = items.stream()
                .map(CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 6. Return cart response
        return CartResponse.builder()
                .items(items)
                .totalItems(items.size())
                .totalQuantity(totalQuantity)
                .totalAmount(totalAmount)
                .build();
    }

    // ADD TO CART
    public CartItem addToCart(AddToCartRequest request, String email) {

        if (request == null || request.getProductId() == null) {
            throw new RuntimeException("Product ID is required");
        }

        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }

        User buyer = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Buyer not found"));

        if (buyer.getRole() != Role.BUYER) {
            throw new RuntimeException("Only buyers can add products to cart");
        }

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (buyer.getId().equals(product.getSeller().getId())) {
            throw new RuntimeException("You cannot add your own product to cart");
        }

        CartItem existingItem = cartItemRepository
                .findByBuyerAndProduct(buyer, product)
                .orElse(null);

        int finalQuantity = request.getQuantity();

        if (existingItem != null) {
            finalQuantity += existingItem.getQuantity();
        }

        if (finalQuantity < product.getMinimumOrderQuantity()) {
            throw new RuntimeException(
                    "Minimum order quantity is " + product.getMinimumOrderQuantity()
            );
        }

        if (finalQuantity > product.getQuantity()) {
            throw new RuntimeException("Requested quantity exceeds available stock");
        }

        if (existingItem != null) {
            existingItem.setQuantity(finalQuantity);
            return cartItemRepository.save(existingItem);
        }

        CartItem newItem = CartItem.builder()
                .buyer(buyer)
                .product(product)
                .quantity(finalQuantity)
                .build();

        return cartItemRepository.save(newItem);
    }

    // REMOVE FROM CART
    public void removeFromCart(
            Long cartItemId,
            String email) {

        User buyer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Buyer not found"));

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        if (!cartItem.getBuyer().getId()
                .equals(buyer.getId())) {

            throw new RuntimeException(
                    "You are not allowed to delete this cart item");
        }

        cartItemRepository.delete(cartItem);
    }
}
