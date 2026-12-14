package com.example.demo.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BuyerProfileRequest {
    @NotBlank(message = "Recipient name is required")
    @Size(max = 100, message = "Name cannot exceed 100 characters")
    private String recipientName;

    @NotBlank(message = "Mobile number is required")
    @Pattern(
            regexp = "^[0-9]{10,15}$",
            message = "Enter a valid mobile number"
    )
    private String mobileNumber;

    @NotBlank(message = "House or building number is required")
    @Size(max = 150)
    private String houseBuildingNumber;

    @NotBlank(message = "Street or area is required")
    @Size(max = 200)
    private String streetArea;

    @NotBlank(message = "City is required")
    @Size(max = 100)
    private String city;

    @NotBlank(message = "State is required")
    @Size(max = 100)
    private String state;

    @NotBlank(message = "PIN code is required")
    @Pattern(
            regexp = "^[0-9]{6}$",
            message = "PIN code must contain exactly 6 digits"
    )
    private String pinCode;

    @Size(max = 200)
    private String landmark;
}
