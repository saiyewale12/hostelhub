package com.hostelhub.controller;

import com.hostelhub.dto.OwnerApplicationDecisionRequest;
import com.hostelhub.dto.OwnerApplicationResponse;
import com.hostelhub.service.OwnerApplicationService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/superadmin/owner-applications")
@Tag(name = "Super-admin owner onboarding", description = "Company review queue and decisions for owner property applications")
@SecurityRequirement(name = "bearerAuth")
public class SuperAdminOwnerApplicationController {
    private final OwnerApplicationService service;

    public SuperAdminOwnerApplicationController(OwnerApplicationService service) { this.service = service; }

    @GetMapping
    public List<OwnerApplicationResponse> list(@RequestParam(required = false) String status) {
        return service.listForSuperAdmin(status);
    }

    @GetMapping("/{id}")
    public OwnerApplicationResponse get(@PathVariable Long id) { return service.getForSuperAdmin(id); }

    @PostMapping("/{id}/decision")
    public OwnerApplicationResponse decide(@PathVariable Long id, @Valid @RequestBody OwnerApplicationDecisionRequest request) {
        return service.decide(id, request);
    }
}
