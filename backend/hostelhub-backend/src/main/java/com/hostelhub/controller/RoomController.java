package com.hostelhub.controller;

import com.hostelhub.dto.RoomRequestDTO;
import com.hostelhub.dto.RoomResponseDTO;
import com.hostelhub.entity.Room;
import com.hostelhub.service.RoomService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @PostMapping
    public ResponseEntity<RoomResponseDTO> createRoom(@Valid @RequestBody RoomRequestDTO requestDTO) {
        Room room = mapToEntity(requestDTO);
        Room created = roomService.createRoom(room);
        return new ResponseEntity<>(mapToResponseDTO(created), HttpStatus.CREATED);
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

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Mapping helpers ──────────────────────────────────────────────────────

    private Room mapToEntity(RoomRequestDTO dto) {
        Room room = new Room();
        room.setRoomNumber(dto.getRoomNumber());
        room.setFloor(dto.getFloor());
        room.setCapacity(dto.getCapacity());
        room.setOccupiedBeds(dto.getOccupiedBeds());
        room.setStatus(dto.getStatus());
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
        return dto;
    }
}
