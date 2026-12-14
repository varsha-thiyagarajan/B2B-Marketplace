package com.example.demo.controller;

import com.example.demo.entity.User;
import com.example.demo.service.UserProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/profile")
public class UserProfileController {

    private final UserProfileService userProfileService;

    public UserProfileController(
            UserProfileService userProfileService) {

        this.userProfileService = userProfileService;
    }

    // ==========================================
    // GET SELLER PROFILE
    // ==========================================

    @GetMapping
    public ResponseEntity<User> getProfile(
            Authentication authentication) {

        User user =
                userProfileService.getProfile(
                        authentication.getName()
                );

        return ResponseEntity.ok(user);
    }

    // ==========================================
    // UPDATE SELLER PROFILE
    // ==========================================

    @PutMapping
    public ResponseEntity<User> updateProfile(
            @RequestBody User profileData,
            Authentication authentication) {

        User updatedUser =
                userProfileService.updateProfile(
                        authentication.getName(),
                        profileData
                );

        return ResponseEntity.ok(updatedUser);
    }
}