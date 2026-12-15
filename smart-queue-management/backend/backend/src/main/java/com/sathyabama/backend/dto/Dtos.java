package com.sathyabama.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.sathyabama.backend.model.CounterStatus;
import com.sathyabama.backend.model.Role;
import com.sathyabama.backend.model.TokenStatus;
import com.sathyabama.backend.model.User;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** Request and response objects used by the REST API. */
public final class Dtos {

    private Dtos() {
    }

    // ---------- Authentication ----------

    public record RegisterRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100, message = "Full name is too long") String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 150, message = "Email is too long") String email,
            @Size(max = 20, message = "Phone number is too long") String phone,
            @NotBlank(message = "Password is required") @Size(min = 6, max = 100, message = "Password must be 6 to 100 characters") String password) {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required") String email,
            @NotBlank(message = "Password is required") String password) {
    }

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            Role role,
            boolean active,
            LocalDateTime createdAt) {

        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                    u.getRole(), u.isActive(), u.getCreatedAt());
        }
    }

    public record AuthResponse(String token, UserResponse user) {
    }

    // ---------- Customer ----------

    public record ServiceResponse(
            Long id,
            String code,
            String name,
            String description,
            int baseMinutes,
            boolean requiresAmount) {
    }

    public record TokenRequest(
            @NotNull(message = "Please choose a service") Long serviceId,
            @Positive(message = "Amount must be greater than zero")
            @Digits(integer = 10, fraction = 2, message = "Amount can have at most 10 digits and 2 decimal places") BigDecimal amount) {
    }

    public record TokenResponse(
            Long id,
            String tokenNumber,
            String serviceName,
            String serviceCode,
            BigDecimal amount,
            TokenStatus status,
            int position,
            int customersAhead,
            Integer estimatedWaitMinutes,
            int estimatedServiceMinutes,
            Integer counterNumber,
            String customerName,
            LocalDateTime createdAt,
            LocalDateTime calledAt,
            LocalDateTime completedAt) {
    }

    public record QueueInfo(int waiting, int serving, int activeCounters) {
    }

    // ---------- Staff ----------

    public record CounterResponse(
            Long id,
            int number,
            String name,
            CounterStatus status,
            Long staffId,
            String staffName,
            Long serviceId,
            String serviceName,
            String serviceCode,
            String currentToken) {
    }

    public record StaffDashboard(CounterResponse counter, TokenResponse current, List<TokenResponse> waiting) {
    }

    // ---------- Admin ----------

    public record AdminQueue(List<TokenResponse> serving, List<TokenResponse> waiting) {
    }

    public record AdminStats(
            long waiting,
            long serving,
            long completedToday,
            long customers,
            long staff,
            long activeCounters) {
    }

    public record CreateUserRequest(
            @NotNull(message = "Role is required") Role role,
            @NotBlank(message = "Full name is required") @Size(max = 100, message = "Full name is too long") String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 150, message = "Email is too long") String email,
            @Size(max = 20, message = "Phone number is too long") String phone,
            @NotBlank(message = "Password is required") @Size(min = 6, max = 100, message = "Password must be 6 to 100 characters") String password) {
    }

    public record UpdateUserRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100, message = "Full name is too long") String fullName,
            @Size(max = 20, message = "Phone number is too long") String phone,
            Boolean active,
            @Size(max = 100, message = "Password is too long") String password) {
    }

    public record CounterRequest(
            @NotNull(message = "Counter number is required") @Min(value = 1, message = "Counter number must be at least 1") @Max(value = 99, message = "Counter number must be 99 or less") Integer number,
            @NotBlank(message = "Counter name is required") @Size(max = 50, message = "Counter name is too long") String name,
            Long serviceId) {
    }

    public record CounterUpdateRequest(
            @NotBlank(message = "Counter name is required") @Size(max = 50, message = "Counter name is too long") String name,
            CounterStatus status,
            Long assignedStaffId,
            Long serviceId) {
    }
}