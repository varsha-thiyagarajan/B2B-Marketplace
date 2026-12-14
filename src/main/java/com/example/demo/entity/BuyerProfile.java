package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name="buyer_profile")
@Getter
@Setter
public class BuyerProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="user_id",nullable=false,unique=true)
    private User user;

    @Column(name="recipient_name",nullable=false,unique=true)
    private String recipientName;

    @Column(name="mobile_number",nullable=false,unique=true)
    private String mobileNumber;

    @Column(name = "house_building_number", nullable = false, length = 150)
    private String houseBuildingNumber;

    @Column(name = "street_area", nullable = false, length = 200)
    private String streetArea;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 100)
    private String state;

    @Column(name = "pin_code", nullable = false, length = 10)
    private String pinCode;

    @Column(length = 200)
    private String landmark;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }


}
