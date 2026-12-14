package com.example.demo.controller;

import com.example.demo.request.BuyerProfileRequest;
import com.example.demo.response.BuyerProfileResponse;
import com.example.demo.service.BuyerProfileService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/buyer-profile")
public class BuyerProfileController {

    private final BuyerProfileService buyerProfileService;

    public BuyerProfileController(BuyerProfileService buyerProfileService) {
        this.buyerProfileService = buyerProfileService;
    }

    // Create buyer profile
    @PostMapping
    public ResponseEntity<BuyerProfileResponse> createProfile(
            @Valid @RequestBody BuyerProfileRequest request,
            Authentication authentication) {

        BuyerProfileResponse response =
                buyerProfileService.createProfile(
                        authentication.getName(), request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get logged-in buyer profile
    @GetMapping
    public ResponseEntity<BuyerProfileResponse> getProfile(
            Authentication authentication) {

        BuyerProfileResponse response =
                buyerProfileService.getProfile(authentication.getName());

        return ResponseEntity.ok(response);
    }

    // Update buyer profile
    @PutMapping
    public ResponseEntity<BuyerProfileResponse> updateProfile(
            @Valid @RequestBody BuyerProfileRequest request,
            Authentication authentication) {

        BuyerProfileResponse response =
                buyerProfileService.updateProfile(
                        authentication.getName(), request);

        return ResponseEntity.ok(response);
    }
}
