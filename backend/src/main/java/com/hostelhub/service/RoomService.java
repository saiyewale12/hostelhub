package com.hostelhub.service;

import com.hostelhub.entity.*;
import com.hostelhub.exception.ResourceAlreadyExistsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.RoomRepository;
import com.hostelhub.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final OwnerApplicationRepository ownerApplications;

    public RoomService(RoomRepository roomRepository, UserRepository userRepository, OwnerApplicationRepository ownerApplications) {
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.ownerApplications = ownerApplications;
    }

    /**
     * Create a new room scoped to the authenticated user's hostel.
     * The hostelId is NEVER taken from the request body — it always comes from the token.
     */
    @Transactional
    public Room createRoom(Room room) {
        User authUser = getAuthenticatedUserOrThrow();
        Hostel hostel = authUser.getHostel();

        if (roomRepository.existsByRoomNumberAndHostelId(room.getRoomNumber(), hostel.getId())) {
            throw new ResourceAlreadyExistsException(
                    "Room with number '" + room.getRoomNumber() + "' already exists in this hostel.");
        }

        validateRoomDetails(room);

        room.setHostel(hostel);
        syncStatusWithVacancies(room);
        if (room.getApprovalStatus() == null) {
            room.setApprovalStatus(RoomApprovalStatus.APPROVED);
        }
        if (room.getPublicationStatus() == null) {
            room.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
        }
        return roomRepository.save(room);
    }

    /**
     * Batch create physical room instances with the same template configuration.
     * Each physical room instance has its own unique room number.
     */
    @Transactional
    public List<Room> createRoomsBatch(Room templateRoom, int physicalQuantity, List<String> roomNumbers) {
        User authUser = getAuthenticatedUserOrThrow();
        Hostel hostel = authUser.getHostel();

        if (physicalQuantity < 1) {
            throw new IllegalArgumentException("Physical quantity must be at least 1.");
        }

        List<String> targetNumbers = new ArrayList<>();
        if (roomNumbers != null && !roomNumbers.isEmpty()) {
            if (roomNumbers.size() != physicalQuantity) {
                throw new IllegalArgumentException("Number of provided room numbers (" + roomNumbers.size()
                        + ") must match the physical quantity (" + physicalQuantity + ").");
            }
            targetNumbers.addAll(roomNumbers);
        } else {
            String base = templateRoom.getRoomNumber();
            if (physicalQuantity == 1) {
                targetNumbers.add(base);
            } else {
                for (int i = 1; i <= physicalQuantity; i++) {
                    targetNumbers.add(base + "-" + i);
                }
            }
        }

        for (String number : targetNumbers) {
            if (roomRepository.existsByRoomNumberAndHostelId(number, hostel.getId())) {
                throw new ResourceAlreadyExistsException("Room with number '" + number + "' already exists in this hostel.");
            }
        }

        List<Room> createdRooms = new ArrayList<>();
        for (String number : targetNumbers) {
            Room physicalInstance = new Room();
            physicalInstance.setRoomNumber(number);
            physicalInstance.setFloor(templateRoom.getFloor());
            physicalInstance.setCapacity(templateRoom.getCapacity());
            physicalInstance.setOccupiedBeds(0);
            physicalInstance.setStatus(RoomStatus.AVAILABLE);
            physicalInstance.setHostel(hostel);

            physicalInstance.setOccupancyType(templateRoom.getOccupancyType() != null ? templateRoom.getOccupancyType() : OccupancyType.P2);
            physicalInstance.setRentAmount(templateRoom.getRentAmount() != null ? templateRoom.getRentAmount() : BigDecimal.ZERO);
            physicalInstance.setDepositAmount(templateRoom.getDepositAmount() != null ? templateRoom.getDepositAmount() : BigDecimal.ZERO);
            physicalInstance.setCurrency(templateRoom.getCurrency() != null ? templateRoom.getCurrency() : "INR");
            physicalInstance.setDepositBasis(templateRoom.getDepositBasis() != null ? templateRoom.getDepositBasis() : DepositBasis.PER_BED);
            physicalInstance.setAmenities(templateRoom.getAmenities());
            physicalInstance.setDescription(templateRoom.getDescription());
            physicalInstance.setImageUrl(templateRoom.getImageUrl());
            physicalInstance.setRoomTypeName(templateRoom.getRoomTypeName() != null ? templateRoom.getRoomTypeName() : templateRoom.getOccupancyType() + " Room");
            physicalInstance.setApprovalStatus(templateRoom.getApprovalStatus() != null ? templateRoom.getApprovalStatus() : RoomApprovalStatus.APPROVED);
            physicalInstance.setPublicationStatus(templateRoom.getPublicationStatus() != null ? templateRoom.getPublicationStatus() : RoomPublicationStatus.PUBLISHED);

            validateRoomDetails(physicalInstance);
            createdRooms.add(roomRepository.save(physicalInstance));
        }

        return createdRooms;
    }

    /**
     * Get a room by ID, enforcing tenant isolation.
     */
    public Room getRoomById(Long id) {
        User authUser = getAuthenticatedUserOrThrow();
        Long hostelId = authUser.getHostel().getId();

        return roomRepository.findByIdAndHostelId(id, hostelId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
    }

    /**
     * Get all rooms for the authenticated user's hostel.
     */
    public List<Room> getRoomsForCurrentHostel() {
        User authUser = getAuthenticatedUserOrThrow();
        return roomRepository.findByHostelId(authUser.getHostel().getId());
    }

    /**
     * Update a room. The room must belong to the authenticated user's hostel.
     * Material changes (rent, capacity, occupancy type) automatically reset approval.
     */
    @Transactional
    public Room updateRoom(Long id, Room roomDetails) {
        Room existingRoom = getRoomById(id); // already enforces tenant isolation

        // If roomNumber changes, check for duplicate within the same hostel
        if (!existingRoom.getRoomNumber().equals(roomDetails.getRoomNumber())) {
            if (roomRepository.existsByRoomNumberAndHostelId(roomDetails.getRoomNumber(), existingRoom.getHostel().getId())) {
                throw new ResourceAlreadyExistsException(
                        "Room with number '" + roomDetails.getRoomNumber() + "' already exists in this hostel.");
            }
        }

        validateRoomDetails(roomDetails);

        // Check for material changes: price/rent, capacity, or occupancy type
        boolean rentChanged = existingRoom.getRentAmount() != null
                && roomDetails.getRentAmount() != null
                && existingRoom.getRentAmount().compareTo(roomDetails.getRentAmount()) != 0;
        boolean capacityChanged = !Objects.equals(existingRoom.getCapacity(), roomDetails.getCapacity());
        boolean occupancyChanged = existingRoom.getOccupancyType() != roomDetails.getOccupancyType();

        boolean materialChange = rentChanged || capacityChanged || occupancyChanged;

        existingRoom.setRoomNumber(roomDetails.getRoomNumber());
        existingRoom.setFloor(roomDetails.getFloor());
        existingRoom.setCapacity(roomDetails.getCapacity());
        existingRoom.setOccupiedBeds(roomDetails.getOccupiedBeds());
        existingRoom.setStatus(roomDetails.getStatus());
        syncStatusWithVacancies(existingRoom);

        if (roomDetails.getOccupancyType() != null) existingRoom.setOccupancyType(roomDetails.getOccupancyType());
        if (roomDetails.getRentAmount() != null) existingRoom.setRentAmount(roomDetails.getRentAmount());
        if (roomDetails.getDepositAmount() != null) existingRoom.setDepositAmount(roomDetails.getDepositAmount());
        if (roomDetails.getCurrency() != null) existingRoom.setCurrency(roomDetails.getCurrency());
        if (roomDetails.getDepositBasis() != null) existingRoom.setDepositBasis(roomDetails.getDepositBasis());
        if (roomDetails.getAmenities() != null) existingRoom.setAmenities(roomDetails.getAmenities());
        if (roomDetails.getDescription() != null) existingRoom.setDescription(roomDetails.getDescription());
        if (roomDetails.getImageUrl() != null) existingRoom.setImageUrl(roomDetails.getImageUrl());
        if (roomDetails.getRoomTypeName() != null) existingRoom.setRoomTypeName(roomDetails.getRoomTypeName());

        // Conservative policy: Material changes on an approved/published room require re-approval
        if (materialChange && existingRoom.getApprovalStatus() == RoomApprovalStatus.APPROVED) {
            existingRoom.setApprovalStatus(RoomApprovalStatus.DRAFT);
            existingRoom.setPublicationStatus(RoomPublicationStatus.UNPUBLISHED);
            existingRoom.setRejectionReason("Material change detected (rent/capacity/occupancy). Please submit for re-approval.");
        } else if (roomDetails.getApprovalStatus() != null) {
            existingRoom.setApprovalStatus(roomDetails.getApprovalStatus());
        }

        if (roomDetails.getPublicationStatus() != null) {
            existingRoom.setPublicationStatus(roomDetails.getPublicationStatus());
        }

        return roomRepository.save(existingRoom);
    }

    /**
     * Owner submits an incomplete or draft room for admin approval.
     */
    @Transactional
    public Room submitRoom(Long id) {
        Room room = getRoomById(id);
        room.setApprovalStatus(RoomApprovalStatus.SUBMITTED);
        room.setRejectionReason(null);
        return roomRepository.save(room);
    }

    /**
     * Owner publishes an approved room.
     */
    @Transactional
    public Room publishRoom(Long id) {
        Room room = getRoomById(id);
        if (room.getApprovalStatus() != RoomApprovalStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only approved rooms can be published. Current status: " + room.getApprovalStatus());
        }
        room.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
        return roomRepository.save(room);
    }

    /**
     * Owner unpublishes / pauses an active room.
     */
    @Transactional
    public Room unpublishRoom(Long id) {
        Room room = getRoomById(id);
        room.setPublicationStatus(RoomPublicationStatus.UNPUBLISHED);
        return roomRepository.save(room);
    }

    /**
     * Delete a room. The room must belong to the authenticated user's hostel.
     */
    @Transactional
    public void deleteRoom(Long id) {
        Room room = getRoomById(id); // already enforces tenant isolation
        roomRepository.delete(room);
    }

    
    /**
     * Admin: get all rooms pending approval.
     */
    public List<Room> getPendingRoomsForAdmin() {
        return roomRepository.findByApprovalStatus(RoomApprovalStatus.SUBMITTED);
    }

    /**
     * Admin: get all rooms.
     */
    public List<Room> getAllRoomsForAdmin() {
        return roomRepository.findAll();
    }

    /**
     * Admin approves a submitted room.
     */
    @Transactional
    public Room approveRoomByAdmin(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        room.setApprovalStatus(RoomApprovalStatus.APPROVED);
        room.setRejectionReason(null);
        return roomRepository.save(room);
    }

    /**
     * Admin rejects a submitted room with reason.
     */
    @Transactional
    public Room rejectRoomByAdmin(Long id, String reason) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        room.setApprovalStatus(RoomApprovalStatus.REJECTED);
        room.setPublicationStatus(RoomPublicationStatus.UNPUBLISHED);
        room.setRejectionReason(reason != null && !reason.isBlank() ? reason : "Submission rejected by administrator.");
        return roomRepository.save(room);
    }

    // Private helpers

    private User getAuthenticatedUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new AccessDeniedException("No authenticated user found.");
        }
        Optional<User> userOpt = userRepository.findByEmail(auth.getName());
        User user = userOpt.orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        if (user.getHostel() == null) {
            throw new AccessDeniedException("Authenticated user is not associated with any hostel.");
        }
        Long hostelId = user.getHostel().getId();
        OwnerApplication latestApplication = ownerApplications.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(hostelId).orElse(null);
        if (latestApplication != null && latestApplication.getStatus() != OwnerApplicationStatus.APPROVED) {
            throw new AccessDeniedException("This property is unavailable while its latest owner application is not approved.");
        }
        return user;
    }

    private void validateRoomDetails(Room room) {
        if (room.getOccupiedBeds() != null && room.getCapacity() != null
                && room.getOccupiedBeds() > room.getCapacity()) {
            throw new IllegalArgumentException(
                    "Occupied beds (" + room.getOccupiedBeds() + ") must not exceed capacity (" + room.getCapacity() + ").");
        }
        if (room.getRentAmount() != null && room.getRentAmount().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Rent amount must be non-negative.");
        }
        if (room.getDepositAmount() != null && room.getDepositAmount().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Deposit amount must be non-negative.");
        }
        if (room.getOccupancyType() != null && room.getCapacity() != null) {
            if (room.getCapacity() < 1) {
                throw new IllegalArgumentException("Capacity must be at least 1.");
            }
        }
    }

    private void syncStatusWithVacancies(Room room) {
        if (room.getStatus() == RoomStatus.MAINTENANCE) {
            return;
        }
        if (room.getAvailableVacancies() == 0) {
            room.setStatus(RoomStatus.FULL);
        } else if (room.getStatus() == RoomStatus.FULL) {
            int occ = room.getOccupiedBeds() != null ? room.getOccupiedBeds() : 0;
            room.setStatus(occ > 0 ? RoomStatus.OCCUPIED : RoomStatus.AVAILABLE);
        }
    }
}