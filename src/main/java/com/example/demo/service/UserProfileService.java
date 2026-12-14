package com.example.demo.service;

import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class UserProfileService {

    private final UserRepository userRepository;

    public UserProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get logged-in seller profile
    public User getProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        // Only SELLER can access seller profile
        if (user.getRole() != Role.SELLER) {
            throw new RuntimeException(
                    "Only sellers can access seller profile"
            );
        }

        return user;
    }

    // Update logged-in seller profile
    public User updateProfile(
            String email,
            User profileData) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        // Only SELLER can update seller profile
        if (user.getRole() != Role.SELLER) {
            throw new RuntimeException(
                    "Only sellers can update seller profile"
            );
        }

        // Update ONLY profile information
        user.setPhone(profileData.getPhone());

        user.setCompanyName(
                profileData.getCompanyName()
        );

        user.setCompanyAddress(
                profileData.getCompanyAddress()
        );

        user.setBusinessCategory(
                profileData.getBusinessCategory()
        );

        user.setCompanyDescription(
                profileData.getCompanyDescription()
        );

        return userRepository.save(user);
    }
}