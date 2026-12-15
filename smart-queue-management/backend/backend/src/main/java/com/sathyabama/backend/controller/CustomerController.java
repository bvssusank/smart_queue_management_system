package com.sathyabama.backend.controller;

import com.sathyabama.backend.dto.Dtos.QueueInfo;
import com.sathyabama.backend.dto.Dtos.ServiceResponse;
import com.sathyabama.backend.dto.Dtos.TokenRequest;
import com.sathyabama.backend.dto.Dtos.TokenResponse;
import com.sathyabama.backend.model.User;
import com.sathyabama.backend.service.QueueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/customer")
public class CustomerController {

    private final QueueService queueService;

    public CustomerController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/services")
    public List<ServiceResponse> services() {
        return queueService.listServices();
    }

    @PostMapping("/tokens")
    public ResponseEntity<TokenResponse> createToken(@AuthenticationPrincipal User user,
                                                     @Valid @RequestBody TokenRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(queueService.generateToken(user, request));
    }

    /** The customer's latest token, or 204 No Content if they have never taken one. */
    @GetMapping("/tokens/current")
    public ResponseEntity<TokenResponse> currentToken(@AuthenticationPrincipal User user) {
        Optional<TokenResponse> token = queueService.currentToken(user);
        if (token.isPresent()) {
            return ResponseEntity.ok(token.get());
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/queue-info")
    public QueueInfo queueInfo() {
        return queueService.queueInfo();
    }
}
