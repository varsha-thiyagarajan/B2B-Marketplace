package com.example.demo.controller;

import com.example.demo.entity.User;
import com.example.demo.response.AdminSellerResponse;
import com.example.demo.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/sellers")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // View pending sellers
    @GetMapping("/pending")
    public ResponseEntity<List<AdminSellerResponse>> getPendingSellers() {

        List<AdminSellerResponse> sellers =
                adminService.getPendingSellers()
                        .stream()
                        .map(this::convertToResponse)
                        .toList();

        return ResponseEntity.ok(sellers);
    }

    // Approve seller
    @PutMapping("/{sellerId}/approve")
    public ResponseEntity<AdminSellerResponse> approveSeller(
            @PathVariable Long sellerId) {

        User seller = adminService.approveSeller(sellerId);

        return ResponseEntity.ok(convertToResponse(seller));
    }

    // Reject seller
    @PutMapping("/{sellerId}/reject")
    public ResponseEntity<AdminSellerResponse> rejectSeller(
            @PathVariable Long sellerId) {

        User seller = adminService.rejectSeller(sellerId);

        return ResponseEntity.ok(convertToResponse(seller));
    }

    private AdminSellerResponse convertToResponse(User user) {

        return AdminSellerResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .companyName(user.getCompanyName())
                .companyAddress(user.getCompanyAddress())
                .businessCategory(user.getBusinessCategory())
                .companyDescription(user.getCompanyDescription())
                .verificationStatus(user.getVerificationStatus())
                .build();
    }
}