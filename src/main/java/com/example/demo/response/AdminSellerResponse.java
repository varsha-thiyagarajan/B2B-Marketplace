package com.example.demo.response;

import com.example.demo.entity.VerificationStatus;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AdminSellerResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String companyName;
    private String companyAddress;
    private String businessCategory;
    private String companyDescription;
    private VerificationStatus verificationStatus;
}