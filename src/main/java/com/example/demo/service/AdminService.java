package com.example.demo.service;

import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.entity.VerificationStatus;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;

    public AdminService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get all sellers waiting for verification
    public List<User> getPendingSellers() {

        return userRepository.findByRoleAndVerificationStatus(
                Role.SELLER,
                VerificationStatus.PENDING
        );
    }

    // Approve seller
    public User approveSeller(Long sellerId) {

        User seller = userRepository.findById(sellerId)
                .orElseThrow(() ->
                        new RuntimeException("Seller not found"));

        if (seller.getRole() != Role.SELLER) {
            throw new RuntimeException("User is not a seller");
        }

        seller.setVerificationStatus(VerificationStatus.APPROVED);

        return userRepository.save(seller);
    }

    // Reject seller
    public User rejectSeller(Long sellerId) {

        User seller = userRepository.findById(sellerId)
                .orElseThrow(() ->
                        new RuntimeException("Seller not found"));

        if (seller.getRole() != Role.SELLER) {
            throw new RuntimeException("User is not a seller");
        }

        seller.setVerificationStatus(VerificationStatus.REJECTED);

        return userRepository.save(seller);
    }
}