package com.example.demo.repository;

import com.example.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entity.Role;
import com.example.demo.entity.VerificationStatus;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User,Long> {



    Optional<User> findByEmail(String email);
    List<User> findByRoleAndVerificationStatus(
            Role role,
            VerificationStatus verificationStatus
    );
}
