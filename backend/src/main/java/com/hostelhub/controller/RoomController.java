package com.hostelhub.controller;

import com.hostelhub.dto.RoomRequestDTO;
import com.hostelhub.dto.RoomResponseDTO;
import com.hostelhub.entity.*;
import com.hostelhub.service.RoomService;
import com.hostelhub.service.RoomPhotoStorage;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rooms")
@Tag(name = "Rooms", description = "Hostel-scoped room inventory management")
@SecurityRequirement(name = "bearerAuth")
public class RoomController {

    private final RoomService roomService;
    private final RoomPhotoStorage roomPhotoStorage;

    public RoomController(RoomService roomService, RoomPhotoStorage roomPhotoStorage) {
        this.roomService = roomService;
        this.roomPhotoStorage = roomPhotoStorage;
    }

    @PostMapping(value = "/upload-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadPhoto(@RequestParam("file") MultipartFile file) {
        RoomPhotoStorage.StoredPhoto stored = roomPhotoStorage.store(file);
        String url = "/api/discovery/rooms/images/" + stored.storageName();
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "imageUrl", url,
                "originalName", stored.originalName()
        ));
    }

    @PostMapping
    public ResponseEntity<RoomResponseDTO> createRoom(@Valid @RequestBody RoomRequestDTO requestDTO) {
        Room room = mapToEntity(requestDTO);
        Room created;
        if (requestDTO.getPhysicalQuantity() != null && requestDTO.getPhysicalQuantity() > 1) {
            List<Room> createdBatch = roomService.createRoomsBatch(room, requestDTO.getPhysicalQuantity(), requestDTO.getRoomNumbers());
            created = createdBatch.get(0);
        } else {
            created = roomService.createRoom(room);
        }
        return new ResponseEntity<>(mapToResponseDTO(created), HttpStatus.CREATED);
    }

    @PostMapping("/batch")
    public ResponseEntity<List<RoomResponseDTO>> createRoomsBatch(@Valid @RequestBody RoomRequestDTO requestDTO) {
        Room template = mapToEntity(requestDTO);
        int quantity = requestDTO.getPhysicalQuantity() != null ? requestDTO.getPhysicalQuantity() : 1;
        List<Room> createdBatch = roomService.createRoomsBatch(template, quantity, requestDTO.getRoomNumbers());
        List<RoomResponseDTO> response = createdBatch.stream().map(this::mapToResponseDTO).collect(Collectors.toList());
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<RoomResponseDTO>> getRoomsForCurrentHostel() {
        List<RoomResponseDTO> rooms = roomService.getRoomsForCurrentHostel()
                .stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(rooms);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoomResponseDTO> getRoomById(@PathVariable Long id) {
        Room room = roomService.getRoomById(id);
        return ResponseEntity.ok(mapToResponseDTO(room));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RoomResponseDTO> updateRoom(@PathVariable Long id,
                                                      @Valid @RequestBody RoomRequestDTO requestDTO) {
        Room roomDetails = mapToEntity(requestDTO);
        Room updated = roomService.updateRoom(id, roomDetails);
        return ResponseEntity.ok(mapToResponseDTO(updated));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<RoomResponseDTO> submitRoom(@PathVariable Long id) {
        Room submitted = roomService.submitRoom(id);
        return ResponseEntity.ok(mapToResponseDTO(submitted));
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<RoomResponseDTO> publishRoom(@PathVariable Long id) {
        Room published = roomService.publishRoom(id);
        return ResponseEntity.ok(mapToResponseDTO(published));
    }

    @PostMapping("/{id}/unpublish")
    public ResponseEntity<RoomResponseDTO> unpublishRoom(@PathVariable Long id) {
        Room unpublished = roomService.unpublishRoom(id);
        return ResponseEntity.ok(mapToResponseDTO(unpublished));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.noContent().build();
    }

    // Mapping helpers

    private Room mapToEntity(RoomRequestDTO dto) {
        Room room = new Room();
        room.setRoomNumber(dto.getRoomNumber());
        room.setFloor(dto.getFloor());
        room.setCapacity(dto.getCapacity());
        room.setOccupiedBeds(dto.getOccupiedBeds());
        room.setStatus(dto.getStatus());

        if (dto.getOccupancyType() != null) {
            room.setOccupancyType(OccupancyType.fromString(dto.getOccupancyType()));
        } else if (dto.getCapacity() != null) {
            room.setOccupancyType(OccupancyType.fromString(dto.getCapacity() + "P"));
        }

        if (dto.getRentAmount() != null) {
            room.setRentAmount(dto.getRentAmount());
        }
        if (dto.getDepositAmount() != null) {
            room.setDepositAmount(dto.getDepositAmount());
        }
        if (dto.getCurrency() != null && !dto.getCurrency().isBlank()) {
            room.setCurrency(dto.getCurrency().trim().toUpperCase());
        }
        if (dto.getDepositBasis() != null && !dto.getDepositBasis().isBlank()) {
            try {
                room.setDepositBasis(DepositBasis.valueOf(dto.getDepositBasis().trim().toUpperCase()));
            } catch (IllegalArgumentException ignored) {
                room.setDepositBasis(DepositBasis.PER_BED);
            }
        }
        room.setAmenities(dto.getAmenities());
        room.setDescription(dto.getDescription());
        room.setImageUrl(dto.getImageUrl());
        room.setRoomTypeName(dto.getRoomTypeName());

        if (Boolean.TRUE.equals(dto.getDraft())) {
            room.setApprovalStatus(RoomApprovalStatus.DRAFT);
            room.setPublicationStatus(RoomPublicationStatus.UNPUBLISHED);
        } else if (dto.getApprovalStatus() != null) {
            try {
                room.setApprovalStatus(RoomApprovalStatus.valueOf(dto.getApprovalStatus().trim().toUpperCase()));
            } catch (IllegalArgumentException ignored) {
                room.setApprovalStatus(RoomApprovalStatus.APPROVED);
            }
        }

        if (dto.getPublicationStatus() != null) {
            try {
                room.setPublicationStatus(RoomPublicationStatus.valueOf(dto.getPublicationStatus().trim().toUpperCase()));
            } catch (IllegalArgumentException ignored) {
                room.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
            }
        }

        return room;
    }

    private RoomResponseDTO mapToResponseDTO(Room room) {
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