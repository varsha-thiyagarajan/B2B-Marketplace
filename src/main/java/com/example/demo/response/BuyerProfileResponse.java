package com.example.demo.response;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class BuyerProfileResponse {

    private Long id;

    private String recipientName;
    private String mobileNumber;

    private String houseBuildingNumber;
    private String streetArea;

    private String city;
    private String state;
    private String pinCode;

    private String landmark;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
