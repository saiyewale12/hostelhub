package com.hostelhub.controller;

import com.hostelhub.dto.RoomApprovalDecisionDTO;
import com.hostelhub.dto.RoomResponseDTO;
import com.hostelhub.entity.Room;
import com.hostelhub.service.RoomService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/rooms")
@Tag(name = "Admin Room Approvals", description = "Administrative approval and rejection of submitted rooms")
@SecurityRequirement(name = "bearerAuth")
public class AdminRoomController {

    private final RoomService roomService;

    public AdminRoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    public ResponseEntity<List<RoomResponseDTO>> getAllRooms() {
        return ResponseEntity.ok(roomService.getAllRoomsForAdmin().stream()
                .map(this::mapToDTO).collect(Collectors.toList()));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<RoomResponseDTO>> getPendingRooms() {
        return ResponseEntity.ok(roomService.getPendingRoomsForAdmin().stream()
                .map(this::mapToDTO).collect(Collectors.toList()));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<RoomResponseDTO> approveRoom(@PathVariable Long id) {
        Room approved = roomService.approveRoomByAdmin(id);
        return ResponseEntity.ok(mapToDTO(approved));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<RoomResponseDTO> rejectRoom(@PathVariable Long id,
                                                      @RequestBody(required = false) RoomApprovalDecisionDTO decision) {
        String reason = decision != null ? decision.getReason() : "Submission rejected by administrator.";
        Room rejected = roomService.rejectRoomByAdmin(id, reason);
        return ResponseEntity.ok(mapToDTO(rejected));
    }

    private RoomResponseDTO mapToDTO(Room room) {
        RoomResponseDTO dto = new RoomResponseDTO();
        dto.setId(room.getId());
        dto.setRoomNumber(room.getRoomNumber());
        dto.setFloor(room.getFloor());
        dto.setCapacity(room.getCapacity());
        dto.setOccupiedBeds(room.getOccupiedBeds());
        dto.setStatus(room.getStatus());
        if (room.getHostel() != null) {
            dto.setHostelId(room.getHostel().getId());
        }
        dto.setOccupancyType(room.getOccupancyType() != null ? room.getOccupancyType().getLabel() : "2P");
        dto.setRentAmount(room.getRentAmount() != null ? room.getRentAmount() : BigDecimal.ZERO);
        dto.setDepositAmount(room.getDepositAmount() != null ? room.getDepositAmount() : BigDecimal.ZERO);
        dto.setCurrency(room.getCurrency() != null ? room.getCurrency() : "INR");
        dto.setDepositBasis(room.getDepositBasis() != null ? room.getDepositBasis().name() : "PER_BED");
        dto.setAmenities(room.getAmenities());
        dto.setDescription(room.getDescription());
        dto.setImageUrl(room.getImageUrl());
        dto.setApprovalStatus(room.getApprovalStatus() != null ? room.getApprovalStatus().name() : "APPROVED");
        dto.setPublicationStatus(room.getPublicationStatus() != null ? room.getPublicationStatus().name() : "PUBLISHED");
        dto.setRejectionReason(room.getRejectionReason());
        dto.setRoomTypeName(room.getRoomTypeName());
        return dto;
    }
}
