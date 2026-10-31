package com.hostelhub.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@Tag(name = "Health", description = "Service health endpoint")
public class HealthController {

    @GetMapping("/api/health")
    public String health() {
        return "HostelHub Backend is running";
    }
}