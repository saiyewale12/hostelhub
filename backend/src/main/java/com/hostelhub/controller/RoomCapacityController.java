package com.hostelhub.controller;

import com.hostelhub.dto.RoomCapacityAdjustmentRequest;
import com.hostelhub.dto.RoomCapacityResponseDTO;
import com.hostelhub.entity.User;
import com.hostelhub.repository.UserRepository;
import com.hostelhub.service.RoomCapacityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/rooms/{id}/capacity")
@Tag(name = "Room Capacity and Vacancy", description = "Authoritative owner room capacity management, maintenance beds, and vacancy tracking")
@SecurityRequirement(name = "bearerAuth")
public class RoomCapacityController {

    private final RoomCapacityService capacityService;
    private final UserRepository userRepository;

    public RoomCapacityController(RoomCapacityService capacityService, UserRepository userRepository) {
        this.capacityService = capacityService;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));
    }

    @GetMapping
    @Operation(summary = "Get detailed capacity, confirmed occupants, maintenance blocks, and available vacancy breakdown")
    public ResponseEntity<RoomCapacityResponseDTO> getCapacity(@PathVariable Long id) {
        User user = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(capacityService.getCapacityBreakdown(user, id));
    }

    @PutMapping
    @Operation(summary = "Adjust total bed capacity or maintenance blocks with required audit reason")
    public ResponseEntity<RoomCapacityResponseDTO> adjustCapacity(
            @PathVariable Long id,
            @Valid @RequestBody RoomCapacityAdjustmentRequest request) {
        User user = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(capacityService.adjustCapacity(user, id, request));
    }
}
