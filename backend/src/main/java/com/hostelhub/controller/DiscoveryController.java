package com.hostelhub.controller;

import com.hostelhub.entity.*;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.RoomRepository;
import com.hostelhub.service.HostelService;
import com.hostelhub.service.RoomPhotoStorage;
import com.hostelhub.service.DocumentStorage;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

/** Public, privacy-safe read models used by the student discovery experience. */
@RestController
@RequestMapping("/api/discovery")
@Tag(name = "Public discovery", description = "Public read-only hostel and available-room listings")
public class DiscoveryController {

    private final HostelService hostelService;
    private final RoomRepository roomRepository;
    private final OwnerApplicationRepository ownerApplicationRepository;
    private final RoomPhotoStorage roomPhotoStorage;
    private final DocumentStorage documentStorage;

    public DiscoveryController(HostelService hostelService,
                               RoomRepository roomRepository,
                               OwnerApplicationRepository ownerApplicationRepository,
                               RoomPhotoStorage roomPhotoStorage,
                               DocumentStorage documentStorage) {
        this.hostelService = hostelService;
        this.roomRepository = roomRepository;
        this.ownerApplicationRepository = ownerApplicationRepository;
        this.roomPhotoStorage = roomPhotoStorage;
        this.documentStorage = documentStorage;
    }

    @GetMapping("/rooms/images/{filename}")
    public ResponseEntity<Resource> getRoomImage(@PathVariable String filename) {
        return serveStoredImage(filename);
    }

    @GetMapping("/hostels/images/{filename}")
    public ResponseEntity<Resource> getHostelImage(@PathVariable String filename) {
        return serveStoredImage(filename);
    }

    private ResponseEntity<Resource> serveStoredImage(String filename) {
        try {
            Path path = roomPhotoStorage.resolve(filename);
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }
            byte[] bytes = Files.readAllBytes(path);
            String contentType = roomPhotoStorage.detectContentType(bytes);
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline().filename(filename).build().toString())
                    .header("X-Content-Type-Options", "nosniff")
                    .body(resource);
        } catch (Exception ex) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/documents/{filename}")
    public ResponseEntity<Resource> getVerificationDocument(@PathVariable String filename) {
        try {
            Path path = documentStorage.resolve(filename);
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }
            byte[] bytes = Files.readAllBytes(path);
            String contentType = documentStorage.detectContentType(bytes, null);
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline().filename(filename).build().toString())
                    .header("X-Content-Type-Options", "nosniff")
                    .body(resource);
        } catch (Exception ex) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/hostels")
    public ResponseEntity<List<HostelListing>> getHostels() {
        return ResponseEntity.ok(hostelService.getAllHostels().stream()
            .filter(this::isPubliclyAvailable)
            .map(this::toHostelListing).toList());
    }

    @GetMapping("/hostels/{id}")
    public ResponseEntity<HostelListing> getHostel(@PathVariable Long id) {
        Hostel hostel = hostelService.getHostelById(id);
        if (!isPubliclyAvailable(hostel)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toHostelListing(hostel));
    }

    @GetMapping("/hostels/{id}/rooms")
    public ResponseEntity<List<RoomListing>> getHostelRooms(@PathVariable Long id) {
        Hostel hostel = hostelService.getHostelById(id);
        if (!isPubliclyAvailable(hostel)) return ResponseEntity.notFound().build();
        List<RoomListing> rooms = roomRepository.findByHostelId(id).stream()
                .filter(this::isRoomAdvertisable)
                .map(this::toRoomListing)
                .toList();
        return ResponseEntity.ok(rooms);
    }

    @GetMapping("/rooms")
    public ResponseEntity<List<RoomListing>> getAvailableRooms() {
        List<RoomListing> rooms = roomRepository.findAll().stream()
                .filter(this::isRoomAdvertisable)
                .map(this::toRoomListing)
                .toList();
        return ResponseEntity.ok(rooms);
    }

    @GetMapping("/rooms/{id}")
    public ResponseEntity<RoomListing> getRoom(@PathVariable Long id) {
        return roomRepository.findById(id)
                .filter(this::isRoomAdvertisable)
                .map(this::toRoomListing)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    private boolean isRoomAdvertisable(Room room) {
        return room.getStatus() != RoomStatus.FULL
                && room.getStatus() != RoomStatus.MAINTENANCE
                && room.getAvailableVacancies() > 0
                && room.getApprovalStatus() == RoomApprovalStatus.APPROVED
                && room.getPublicationStatus() == RoomPublicationStatus.PUBLISHED
                && isPubliclyAvailable(room.getHostel());
    }

    private boolean isPubliclyAvailable(Hostel hostel) {
        return ownerApplicationRepository.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(hostel.getId())
                .map(application -> application.getStatus() == OwnerApplicationStatus.APPROVED)
                .orElse(true);
    }

    private HostelListing toHostelListing(Hostel hostel) {
        return new HostelListing(
                hostel.getId(),
                hostel.getName(),
                hostel.getAddress(),
                hostel.getPhone(),
                hostel.getEmail(),
                hostel.getPropertyType(),
                hostel.getDescription(),
                hostel.getAmenities(),
                hostel.getImageUrl()
        );
    }

    private RoomListing toRoomListing(Room room) {
        Hostel hostel = room.getHostel();
        return new RoomListing(
                room.getId(),
                room.getRoomNumber(),
                room.getFloor(),
                room.getCapacity(),
                room.getOccupiedBeds(),
                room.getAvailableVacancies(),
                hostel.getId(),
                hostel.getName(),
                hostel.getAddress(),
                room.getOccupancyType() != null ? room.getOccupancyType().getLabel() : "2P",
                room.getRentAmount() != null ? room.getRentAmount() : BigDecimal.ZERO,
                room.getDepositAmount() != null ? room.getDepositAmount() : BigDecimal.ZERO,
                room.getCurrency() != null ? room.getCurrency() : "INR",
                room.getDepositBasis() != null ? room.getDepositBasis().name() : "PER_BED",
                room.getAmenities(),
                room.getDescription(),
                room.getImageUrl());
    }

    public record HostelListing(
            Long id,
            String name,
            String address,
            String phone,
            String email,
            String propertyType,
            String description,
            String amenities,
            String imageUrl) { }

    public record RoomListing(
            Long id,
            String roomNumber,
            Integer floor,
            Integer capacity,
            Integer occupiedBeds,
            Integer availableBeds,
            Long hostelId,
            String hostelName,
            String hostelAddress,
            String occupancyType,
            BigDecimal rentAmount,
            BigDecimal depositAmount,
            String currency,
            String depositBasis,
            String amenities,
            String description,
            String imageUrl) { }
}