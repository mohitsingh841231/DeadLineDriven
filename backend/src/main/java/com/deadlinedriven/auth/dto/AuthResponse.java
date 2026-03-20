package com.deadlinedriven.auth.dto;

public record AuthResponse(
    String token,
    UserProfile user
) {
    public record UserProfile(Long id, String fullName, String email) {}
}
