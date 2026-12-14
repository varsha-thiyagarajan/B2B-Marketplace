package com.example.demo.service;
import com.example.demo.entity.BuyerProfile;
import com.example.demo.entity.User;
import com.example.demo.repository.BuyerProfileRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.request.BuyerProfileRequest;
import com.example.demo.response.BuyerProfileResponse;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

@Service
public class BuyerProfileService {

    private final BuyerProfileRepository buyerProfileRepository;
    private final UserRepository userRepository;

    public BuyerProfileService(
            BuyerProfileRepository buyerProfileRepository,
            UserRepository userRepository) {

        this.buyerProfileRepository = buyerProfileRepository;
        this.userRepository = userRepository;
    }

    // Create buyer profile
    @Transactional
    public BuyerProfileResponse createProfile(
            String email,
            BuyerProfileRequest request) {

        User user = getUser(email);

        if (buyerProfileRepository.existsByUser(user)) {
            throw new RuntimeException(
                    "Buyer profile already exists");
        }

        BuyerProfile profile = new BuyerProfile();

        profile.setUser(user);

        updateProfileFields(profile, request);

        BuyerProfile savedProfile =
                buyerProfileRepository.save(profile);

        return convertToResponse(savedProfile);
    }

    // Get buyer profile
    @Transactional(readOnly = true)
    public BuyerProfileResponse getProfile(String email) {

        User user = getUser(email);

        BuyerProfile profile = buyerProfileRepository
                .findByUser(user)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Buyer profile not found"));

        return convertToResponse(profile);
    }

    // Update buyer profile
    @Transactional
    public BuyerProfileResponse updateProfile(
            String email,
            BuyerProfileRequest request) {

        User user = getUser(email);

        BuyerProfile profile = buyerProfileRepository
                .findByUser(user)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Buyer profile not found"));

        updateProfileFields(profile, request);

        BuyerProfile updatedProfile =
                buyerProfileRepository.save(profile);

        return convertToResponse(updatedProfile);
    }

    // Find registered user
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"));
    }

    // Copy request fields into entity
    private void updateProfileFields(
            BuyerProfile profile,
            BuyerProfileRequest request) {

        profile.setRecipientName(request.getRecipientName());
        profile.setMobileNumber(request.getMobileNumber());

        profile.setHouseBuildingNumber(
                request.getHouseBuildingNumber());

        profile.setStreetArea(request.getStreetArea());

        profile.setCity(request.getCity());
        profile.setState(request.getState());
        profile.setPinCode(request.getPinCode());

        profile.setLandmark(request.getLandmark());
    }

    // Convert entity into response DTO
    private BuyerProfileResponse convertToResponse(
            BuyerProfile profile) {

        BuyerProfileResponse response =
                new BuyerProfileResponse();

        response.setId(profile.getId());

        response.setRecipientName(profile.getRecipientName());
        response.setMobileNumber(profile.getMobileNumber());

        response.setHouseBuildingNumber(
                profile.getHouseBuildingNumber());

        response.setStreetArea(profile.getStreetArea());

        response.setCity(profile.getCity());
        response.setState(profile.getState());
        response.setPinCode(profile.getPinCode());

        response.setLandmark(profile.getLandmark());

        response.setCreatedAt(profile.getCreatedAt());
        response.setUpdatedAt(profile.getUpdatedAt());

        return response;
    }
}