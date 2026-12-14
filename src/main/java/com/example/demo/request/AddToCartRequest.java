package com.example.demo.request;
import lombok.*;
@Getter
@Setter
@NoArgsConstructor
@Builder
@AllArgsConstructor
public class AddToCartRequest {
    private Long productId;
    private Integer quantity;
}
