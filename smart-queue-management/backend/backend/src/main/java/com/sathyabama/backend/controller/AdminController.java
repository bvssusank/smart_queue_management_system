package com.sathyabama.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sathyabama.backend.dto.Dtos.AdminQueue;
import com.sathyabama.backend.dto.Dtos.AdminStats;
import com.sathyabama.backend.dto.Dtos.CounterRequest;
import com.sathyabama.backend.dto.Dtos.CounterResponse;
import com.sathyabama.backend.dto.Dtos.CounterUpdateRequest;
import com.sathyabama.backend.dto.Dtos.CreateUserRequest;
import com.sathyabama.backend.dto.Dtos.ServiceResponse;
import com.sathyabama.backend.dto.Dtos.UpdateUserRequest;
import com.sathyabama.backend.dto.Dtos.UserResponse;
import com.sathyabama.backend.model.Role;
import com.sathyabama.backend.service.AdminService;
import com.sathyabama.backend.service.QueueService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final QueueService queueService;

    public AdminController(AdminService adminService, QueueService queueService) {
        this.adminService = adminService;
        this.queueService = queueService;
    }

    @GetMapping("/stats")
    public AdminStats stats() {
        return queueService.adminStats();
    }

    @GetMapping("/queue")
    public AdminQueue queue() {
        return queueService.adminQueue();
    }

    @GetMapping("/services")
    public List<ServiceResponse> services() {
        return queueService.listServices();
    }

    @GetMapping("/users")
    public List<UserResponse> users(@RequestParam Role role) {
        return adminService.listUsers(role);
    }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request) {
        return adminService.createUser(request);
    }

    @PutMapping("/users/{id}")
    public UserResponse updateUser(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request) {
        return adminService.updateUser(id, request);
    }

    @GetMapping("/counters")
    public List<CounterResponse> counters() {
        return adminService.listCounters();
    }

    @PostMapping("/counters")
    @ResponseStatus(HttpStatus.CREATED)
    public CounterResponse createCounter(@Valid @RequestBody CounterRequest request) {
        return adminService.createCounter(request);
    }

    @PutMapping("/counters/{id}")
    public CounterResponse updateCounter(@PathVariable Long id, @Valid @RequestBody CounterUpdateRequest request) {
        return adminService.updateCounter(id, request);
    }
}