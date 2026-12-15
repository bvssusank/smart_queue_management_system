package com.sathyabama.backend.service;

import com.sathyabama.backend.dto.Dtos.CounterRequest;
import com.sathyabama.backend.dto.Dtos.CounterResponse;
import com.sathyabama.backend.dto.Dtos.CounterUpdateRequest;
import com.sathyabama.backend.dto.Dtos.CreateUserRequest;
import com.sathyabama.backend.dto.Dtos.UpdateUserRequest;
import com.sathyabama.backend.dto.Dtos.UserResponse;
import com.sathyabama.backend.exception.ApiException;
import com.sathyabama.backend.model.BankService;
import com.sathyabama.backend.model.Counter;
import com.sathyabama.backend.model.CounterStatus;
import com.sathyabama.backend.model.Role;
import com.sathyabama.backend.model.User;
import com.sathyabama.backend.repository.BankServiceRepository;
import com.sathyabama.backend.repository.CounterRepository;
import com.sathyabama.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final CounterRepository counterRepository;
    private final BankServiceRepository bankServiceRepository;
    private final PasswordEncoder passwordEncoder;
    private final QueueService queueService;

    public AdminService(UserRepository userRepository,
                        CounterRepository counterRepository,
                        BankServiceRepository bankServiceRepository,
                        PasswordEncoder passwordEncoder,
                        QueueService queueService) {
        this.userRepository = userRepository;
        this.counterRepository = counterRepository;
        this.bankServiceRepository = bankServiceRepository;
        this.passwordEncoder = passwordEncoder;
        this.queueService = queueService;
    }

    // ------------------------------------------------------------------ users

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers(Role role) {
        if (role != Role.STAFF && role != Role.CUSTOMER) {
            throw ApiException.badRequest("Role must be STAFF or CUSTOMER.");
        }
        return userRepository.findByRoleOrderByFullNameAsc(role).stream().map(UserResponse::from).toList();
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        if (request.role() != Role.STAFF && request.role() != Role.CUSTOMER) {
            throw ApiException.badRequest("Only staff and customer accounts can be created here.");
        }
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(AuthService.blankToNull(request.phone()));
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id).orElseThrow(() -> ApiException.notFound("User not found."));
        if (user.getRole() == Role.ADMIN) {
            throw ApiException.badRequest("Admin accounts cannot be changed here.");
        }
        user.setFullName(request.fullName().trim());
        user.setPhone(AuthService.blankToNull(request.phone()));

        if (request.password() != null && !request.password().isBlank()) {
            if (request.password().length() < 6) {
                throw ApiException.badRequest("Password must be 6 to 100 characters");
            }
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }

        if (request.active() != null && request.active() != user.isActive()) {
            if (!request.active() && user.getRole() == Role.STAFF) {
                counterRepository.findByAssignedStaffId(user.getId()).ifPresent(counter -> {
                    if (counter.getStatus() == CounterStatus.SERVING) {
                        throw ApiException.conflict("This staff member is serving a customer. Finish the service first.");
                    }
                    counter.setAssignedStaff(null);
                });
            }
            user.setActive(request.active());
        }
        return UserResponse.from(user);
    }

    // ------------------------------------------------------------------ counters

    @Transactional(readOnly = true)
    public List<CounterResponse> listCounters() {
        return counterRepository.findAllByOrderByNumberAsc().stream().map(queueService::counterResponse).toList();
    }

    @Transactional
    public CounterResponse createCounter(CounterRequest request) {
        if (counterRepository.existsByNumber(request.number())) {
            throw ApiException.conflict("Counter number " + request.number() + " already exists.");
        }
        Counter counter = new Counter();
        counter.setNumber(request.number());
        counter.setName(request.name().trim());
        counter.setStatus(CounterStatus.AVAILABLE);
        assignService(counter, request.serviceId());
        return queueService.counterResponse(counterRepository.save(counter));
    }

    @Transactional
    public CounterResponse updateCounter(Long id, CounterUpdateRequest request) {
        Counter counter = counterRepository.findByIdForUpdate(id)
                .orElseThrow(() -> ApiException.notFound("Counter not found."));

        User currentStaff = counter.getAssignedStaff();
        Long currentStaffId = currentStaff == null ? null : currentStaff.getId();
        BankService currentService = counter.getAssignedService();
        Long currentServiceId = currentService == null ? null : currentService.getId();
        boolean serving = counter.getStatus() == CounterStatus.SERVING;

        if (serving && !Objects.equals(currentStaffId, request.assignedStaffId())) {
            throw ApiException.conflict("This counter is serving a customer. Finish the service before changing its staff.");
        }
        if (serving && !Objects.equals(currentServiceId, request.serviceId())) {
            throw ApiException.conflict("This counter is serving a customer. Finish the service before changing its assigned service.");
        }
        if (request.status() == CounterStatus.SERVING) {
            throw ApiException.badRequest("Status must be Available or Inactive.");
        }

        counter.setName(request.name().trim());
        if (!serving) {
            if (request.status() != null) {
                counter.setStatus(request.status());
            }
            assignStaff(counter, request.assignedStaffId());
            assignService(counter, request.serviceId());
        }
        return queueService.counterResponse(counter);
    }

    private void assignService(Counter counter, Long serviceId) {
        if (serviceId == null) {
            counter.setAssignedService(null);
            return;
        }
        BankService service = bankServiceRepository.findById(serviceId)
                .orElseThrow(() -> ApiException.badRequest("Choose a valid bank service."));
        counter.setAssignedService(service);
    }

    private void assignStaff(Counter counter, Long staffId) {
        if (staffId == null) {
            counter.setAssignedStaff(null);
            return;
        }
        User staff = userRepository.findById(staffId)
                .filter(u -> u.getRole() == Role.STAFF && u.isActive())
                .orElseThrow(() -> ApiException.badRequest("Choose an active staff member."));

        // A staff member works at one counter only.
        counterRepository.findByAssignedStaffId(staffId).ifPresent(other -> {
            if (!other.getId().equals(counter.getId())) {
                if (other.getStatus() == CounterStatus.SERVING) {
                    throw ApiException.conflict("That staff member is serving a customer at another counter.");
                }
                other.setAssignedStaff(null);
            }
        });
        counter.setAssignedStaff(staff);
    }
}