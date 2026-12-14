
package com.example.demo.controller;

import com.example.demo.entity.CartItem;
import com.example.demo.request.AddToCartRequest;
import com.example.demo.request.UpdateCartQuantityRequest;
import com.example.demo.response.CartResponse;
import com.example.demo.service.CartService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // ADD TO CART
    @PostMapping
    public ResponseEntity<CartItem> addToCart(
            @RequestBody AddToCartRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        CartItem cartItem = cartService.addToCart(request, email);

        return ResponseEntity.ok(cartItem);
    }

    // VIEW CART
    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            Authentication authentication) {

        String email = authentication.getName();

        CartResponse cart = cartService.getCart(email);

        return ResponseEntity.ok(cart);
    }

    // UPDATE QUANTITY
    @PutMapping("/items/{productId}")
    public ResponseEntity<CartItem> updateCartQuantity(
            @PathVariable Long productId,
            @RequestBody UpdateCartQuantityRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        CartItem updatedItem = cartService.updateCartQuantity(
                productId,
                request.getQuantity(),
                email
        );

        return ResponseEntity.ok(updatedItem);
    }

    // REMOVE ITEM
    @DeleteMapping("/{cartItemId}")
    public ResponseEntity<Void> removeFromCart(
            @PathVariable Long cartItemId,
            Authentication authentication) {

        String email = authentication.getName();

        cartService.removeFromCart(cartItemId, email);

        return ResponseEntity.noContent().build();
    }

    // CLEAR CART
    @DeleteMapping
    public ResponseEntity<Void> clearCart(
            Authentication authentication) {

        String email = authentication.getName();

        cartService.clearCart(email);

        return ResponseEntity.noContent().build();
    }
}
