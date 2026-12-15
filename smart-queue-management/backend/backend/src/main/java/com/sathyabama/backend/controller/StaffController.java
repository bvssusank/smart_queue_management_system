package com.sathyabama.backend.controller;

import com.sathyabama.backend.dto.Dtos.StaffDashboard;
import com.sathyabama.backend.model.User;
import com.sathyabama.backend.service.QueueService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/staff")
public class StaffController {

    private final QueueService queueService;

    public StaffController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/dashboard")
    public StaffDashboard dashboard(@AuthenticationPrincipal User user) {
        return queueService.staffDashboard(user);
    }

    @PostMapping("/call-next")
    public StaffDashboard callNext(@AuthenticationPrincipal User user) {
        return queueService.callNext(user);
    }

    @PostMapping("/complete")
    public StaffDashboard complete(@AuthenticationPrincipal User user) {
        return queueService.complete(user);
    }
}
