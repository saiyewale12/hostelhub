package com.hostelhub.controller;

import com.hostelhub.dto.HostelRequestDTO;
import com.hostelhub.dto.HostelResponseDTO;
import com.hostelhub.entity.Hostel;
import com.hostelhub.service.HostelService;
import com.hostelhub.service.RoomPhotoStorage;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/hostels")
@Tag(name = "Hostels", description = "Authenticated hostel creation, retrieval, and owner profile management")
@SecurityRequirement(name = "bearerAuth")
public class HostelController {

    private final HostelService hostelService;
    private final RoomPhotoStorage roomPhotoStorage;

    public HostelController(HostelService hostelService, RoomPhotoStorage roomPhotoStorage) {
        this.hostelService = hostelService;
        this.roomPhotoStorage = roomPhotoStorage;
    }

    @PostMapping
    public ResponseEntity<HostelResponseDTO> createHostel(@Valid @RequestBody HostelRequestDTO requestDTO) {
        Hostel hostel = mapToEntity(requestDTO);
        Hostel createdHostel = hostelService.createHostel(hostel);
        return new ResponseEntity<>(mapToResponseDTO(createdHostel), HttpStatus.CREATED);
    }

    @GetMapping("/me")
    public ResponseEntity<HostelResponseDTO> getMyHostel() {
        return ResponseEntity.ok(mapToResponseDTO(hostelService.getMyHostel()));
    }

    @PutMapping("/me")
    public ResponseEntity<HostelResponseDTO> updateMyHostel(@Valid @RequestBody HostelRequestDTO requestDTO) {
        return ResponseEntity.ok(mapToResponseDTO(hostelService.updateMyHostel(requestDTO)));
    }

    @PostMapping("/me/image")
    public ResponseEntity<HostelResponseDTO> uploadMyHostelImage(@RequestParam("file") MultipartFile file) {
        RoomPhotoStorage.StoredPhoto stored = roomPhotoStorage.store(file);
        String imageUrl = "/api/discovery/hostels/images/" + stored.storageName();
        return ResponseEntity.ok(mapToResponseDTO(hostelService.updateMyHostelImage(imageUrl)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HostelResponseDTO> getHostelById(@PathVariable Long id) {
        Hostel hostel = hostelService.getHostelById(id);
        return ResponseEntity.ok(mapToResponseDTO(hostel));
    }

    @GetMapping
    public ResponseEntity<List<HostelResponseDTO>> getAllHostels() {
        List<Hostel> hostels = hostelService.getAllHostels();
        List<HostelResponseDTO> responseDTOs = hostels.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responseDTOs);
    }

    private Hostel mapToEntity(HostelRequestDTO dto) {
        Hostel hostel = new Hostel();
        hostel.setName(dto.getName());
        hostel.setEmail(dto.getEmail());
        hostel.setPhone(dto.getPhone());
        hostel.setAddress(dto.getAddress());
        hostel.setPropertyType(dto.getPropertyType());
        hostel.setDescription(dto.getDescription());
        hostel.setAmenities(dto.getAmenities());
        hostel.setImageUrl(dto.getImageUrl());
        return hostel;
    }

    private HostelResponseDTO mapToResponseDTO(Hostel hostel) {
        return new HostelResponseDTO(
                hostel.getId(),
                hostel.getName(),
                hostel.getEmail(),
                hostel.getPhone(),
                hostel.getAddress(),
                hostel.getPropertyType(),
                hostel.getDescription(),
                hostel.getAmenities(),
                hostel.getImageUrl()
        );
    }
}
