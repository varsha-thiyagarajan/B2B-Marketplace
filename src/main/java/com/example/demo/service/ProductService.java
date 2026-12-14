package com.example.demo.service;

import com.example.demo.entity.Product;
import com.example.demo.entity.User;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.response.ProductResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.example.demo.exception.UnauthorizedProductAccessException;
import java.io.IOException;
import java.util.List;
import com.example.demo.entity.Role;
import com.example.demo.entity.VerificationStatus;
@Service
public class ProductService {
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final S3Service s3Service;

    public ProductService(
            ProductRepository productRepository,
            S3Service s3Service,UserRepository userRepository) {

        this.productRepository = productRepository;
        this.s3Service = s3Service;
        this.userRepository = userRepository;
    }

    public ProductResponse createProduct(
            Product product,
            String email) {

        User seller =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                ));
        if (seller.getRole() == Role.SELLER &&
                seller.getVerificationStatus() != VerificationStatus.APPROVED) {

            throw new org.springframework.security.access.AccessDeniedException(
                    "Your company has not been approved to sell products"
            );
        }

        product.setSeller(seller);

        Product savedProduct =
                productRepository.save(product);

        return toResponse(savedProduct);
    }
    public List<ProductResponse> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProductResponse getProductById(Long id) {

        Product product =
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                ));

        return toResponse(product);
    }

    public ProductResponse updateProduct(
            Long id,
            Product updatedProduct,
            String email) {

        Product existingProduct =
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                ));
        User seller=userRepository.findByEmail(email)
                        .orElseThrow(()->
                                new RuntimeException("Authenticated user not found"));
        if(!existingProduct.getSeller().getId().equals(seller.getId()))
        {

            throw new UnauthorizedProductAccessException(
                    "You are not allowed to update this product"
            );

        }

        existingProduct.setName(
                updatedProduct.getName()
        );

        existingProduct.setDescription(
                updatedProduct.getDescription()
        );

        existingProduct.setPrice(
                updatedProduct.getPrice()
        );

        existingProduct.setQuantity(
                updatedProduct.getQuantity()
        );

        existingProduct.setMinimumOrderQuantity(
                updatedProduct.getMinimumOrderQuantity()
        );

        existingProduct.setCategory(
                updatedProduct.getCategory()
        );

        existingProduct.setImageUrl(
                updatedProduct.getImageUrl()
        );

        Product savedProduct =
                productRepository.save(existingProduct);

        return toResponse(savedProduct);
    }

    public void deleteProduct(
            Long id,
            String email) {

        Product existingProduct =
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                ));

        User seller =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                ));

        if (!existingProduct.getSeller().getId()
                .equals(seller.getId())) {

            throw new UnauthorizedProductAccessException(
                    "You are not allowed to delete this product"
            );
        }

        productRepository.delete(existingProduct);
    }

    public ProductResponse uploadProductImage(
            Long productId,
            MultipartFile file)
            throws IOException {

        Product product =
                productRepository.findById(productId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                ));

        String imageKey =
                s3Service.uploadFile(file);

        product.setImageUrl(imageKey);

        Product savedProduct =
                productRepository.save(product);

        return toResponse(savedProduct);
    }

    public List<ProductResponse> getProductsBySeller(
            Long sellerId) {

        return productRepository
                .findBySellerId(sellerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ProductResponse toResponse(Product product) {

        String imageUrl = null;

        if (product.getImageUrl() != null
                && !product.getImageUrl().isBlank()) {

            imageUrl =
                    s3Service.generatePresignedUrl(
                            product.getImageUrl()
                    );
        }

        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .quantity(product.getQuantity())
                .minimumOrderQuantity(
                        product.getMinimumOrderQuantity()
                )
                .category(product.getCategory())
                .sellerId(
                        product.getSeller().getId()
                )
                .sellerName(
                        product.getSeller().getName()
                )
                .sellerEmail(
                        product.getSeller().getEmail()
                )
                .sellerRole(
                        product.getSeller().getRole()
                )
                .imageUrl(imageUrl)
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}