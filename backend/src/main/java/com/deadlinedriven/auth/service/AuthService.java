package com.deadlinedriven.auth.service;

import com.deadlinedriven.auth.dto.AuthResponse;
import com.deadlinedriven.auth.dto.LoginRequest;
import com.deadlinedriven.auth.dto.RegisterRequest;
import com.deadlinedriven.auth.entity.AppUser;
import com.deadlinedriven.auth.repository.AppUserRepository;
import com.deadlinedriven.auth.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(
        AppUserRepository appUserRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        AuthenticationManager authenticationManager
    ) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        if (appUserRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        AppUser user = new AppUser();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole("ROLE_USER");

        AppUser savedUser = appUserRepository.save(user);

        org.springframework.security.core.userdetails.UserDetails principal =
            org.springframework.security.core.userdetails.User.withUsername(savedUser.getEmail())
                .password(savedUser.getPassword())
                .roles("USER")
                .build();

        String jwt = jwtService.generateToken(principal);

        return new AuthResponse(
            jwt,
            new AuthResponse.UserProfile(savedUser.getId(), savedUser.getFullName(), savedUser.getEmail())
        );
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        AppUser user = appUserRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        org.springframework.security.core.userdetails.UserDetails principal =
            org.springframework.security.core.userdetails.User.withUsername(user.getEmail())
                .password(user.getPassword())
                .roles("USER")
                .build();

        String jwt = jwtService.generateToken(principal);

        return new AuthResponse(
            jwt,
            new AuthResponse.UserProfile(user.getId(), user.getFullName(), user.getEmail())
        );
    }
}
