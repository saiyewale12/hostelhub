package com.hostelhub.controller;

import com.hostelhub.dto.AllocationRequestDTO;
import com.hostelhub.dto.AllocationResponseDTO;
import com.hostelhub.service.AllocationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/allocations")
@Tag(name = "Room Allocation", description = "Whole-room and individual-bed tenancy allocation management")
@SecurityRequirement(name = "bearerAuth")
public class AllocationController {

    private final AllocationService allocationService;

    public AllocationController(AllocationService allocationService) {
        this.allocationService = allocationService;
    }

    @PostMapping
    public ResponseEntity<AllocationResponseDTO> createAllocation(@Valid @RequestBody AllocationRequestDTO request) {
        AllocationResponseDTO created = allocationService.createAllocation(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/my")
    @Operation(summary = "List room allocations/admissions for the authenticated student")
    public ResponseEntity<List<AllocationResponseDTO>> getMyAllocations() {
        return ResponseEntity.ok(allocationService.getMyAllocations());
    }

    @GetMapping
    public ResponseEntity<List<AllocationResponseDTO>> getAllocationsForCurrentHostel() {
        return ResponseEntity.ok(allocationService.getAllocationsForCurrentHostel());
    }

    @GetMapping("/room/{roomId}")
    public ResponseEntity<List<AllocationResponseDTO>> getAllocationsForRoom(@PathVariable Long roomId) {
        return ResponseEntity.ok(allocationService.getAllocationsForRoom(roomId));
    }

    @PostMapping("/{id}/checkout")
    public ResponseEntity<AllocationResponseDTO> checkout(@PathVariable Long id) {
        return ResponseEntity.ok(allocationService.checkout(id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<AllocationResponseDTO> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(allocationService.cancel(id));
    }

    @PatchMapping("/{id}/deposit")
    public ResponseEntity<AllocationResponseDTO> updateDepositStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        boolean paid = body.getOrDefault("paid", false);
        return ResponseEntity.ok(allocationService.toggleDepositPaid(id, paid));
    }
}
