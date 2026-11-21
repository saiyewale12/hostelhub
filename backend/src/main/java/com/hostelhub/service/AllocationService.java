package com.hostelhub.service;

import com.hostelhub.dto.AllocationRequestDTO;
import com.hostelhub.dto.AllocationResponseDTO;
import com.hostelhub.entity.*;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.RoomAllocationRepository;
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
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class AllocationService {

    private final RoomAllocationRepository allocationRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final OwnerApplicationRepository ownerApplications;

    public AllocationService(RoomAllocationRepository allocationRepository,
                             RoomRepository roomRepository,
                             UserRepository userRepository,
                             OwnerApplicationRepository ownerApplications) {
        this.allocationRepository = allocationRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.ownerApplications = ownerApplications;
    }

    @Transactional
    public AllocationResponseDTO createAllocation(AllocationRequestDTO request) {
        User authUser = getAuthenticatedUserOrThrow();
        Long hostelId = authUser.getHostel().getId();

        Room room = roomRepository.findByIdAndHostelId(request.getRoomId(), hostelId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.getRoomId()));

        if (room.getStatus() == RoomStatus.MAINTENANCE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot allocate beds in a room under maintenance.");
        }

        AllocationType allocType;
        try {
            allocType = AllocationType.valueOf(request.getAllocationType().trim().toUpperCase());
        } catch (Exception e) {
            allocType = AllocationType.BED;
        }

        long activeCount = allocationRepository.countByRoomIdAndStatus(room.getId(), AllocationStatus.ACTIVE);

        if (allocType == AllocationType.WHOLE_ROOM) {
            if (activeCount > 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Cannot allocate whole room: active bed allocations (" + activeCount + ") already exist.");
            }
            room.setOccupiedBeds(room.getCapacity());
            room.setStatus(RoomStatus.OCCUPIED);
        } else {
            boolean wholeRoomActive = allocationRepository.existsByRoomIdAndStatusAndAllocationType(
                    room.getId(), AllocationStatus.ACTIVE, AllocationType.WHOLE_ROOM);
            if (wholeRoomActive) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Cannot allocate bed: room is currently allocated as a whole-room booking.");
            }

            Integer bedNum = request.getBedNumber();
            if (bedNum == null || bedNum < 1 || bedNum > room.getCapacity()) {
                List<RoomAllocation> activeAllocations = allocationRepository.findByRoomIdAndStatus(room.getId(), AllocationStatus.ACTIVE);
                List<Integer> occupiedBeds = activeAllocations.stream()
                        .map(RoomAllocation::getBedNumber)
                        .filter(Objects::nonNull)
                        .toList();
                Integer foundSlot = null;
                for (int b = 1; b <= room.getCapacity(); b++) {
                    if (!occupiedBeds.contains(b)) {
                        foundSlot = b;
                        break;
                    }
                }
                if (foundSlot == null) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "No vacant beds available in this room.");
                }
                bedNum = foundSlot;
            } else {
                if (allocationRepository.existsByRoomIdAndBedNumberAndStatus(room.getId(), bedNum, AllocationStatus.ACTIVE)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Bed " + bedNum + " is already actively occupied.");
                }
            }

            if (activeCount >= room.getCapacity()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Room capacity (" + room.getCapacity() + ") is fully allocated.");
            }

            request.setBedNumber(bedNum);
            int newOccupied = (int) (activeCount + 1);
            room.setOccupiedBeds(newOccupied);
            if (newOccupied >= room.getCapacity()) {
                room.setStatus(RoomStatus.FULL);
            } else {
                room.setStatus(RoomStatus.OCCUPIED);
            }
        }

        RoomAllocation allocation = new RoomAllocation();
        allocation.setRoom(room);
        allocation.setAllocationType(allocType);
        allocation.setBedNumber(allocType == AllocationType.WHOLE_ROOM ? null : request.getBedNumber());
        allocation.setOccupantName(request.getOccupantName());
        allocation.setOccupantEmail(request.getOccupantEmail());
        allocation.setOccupantPhone(request.getOccupantPhone());
        allocation.setCheckInDate(request.getCheckInDate() != null ? request.getCheckInDate() : LocalDate.now());
        allocation.setCheckOutDate(request.getCheckOutDate());
        allocation.setStatus(AllocationStatus.ACTIVE);

        if (request.getAgreedRentAmount() != null && request.getAgreedRentAmount().compareTo(BigDecimal.ZERO) >= 0) {
            allocation.setAgreedRentAmount(request.getAgreedRentAmount());
        } else {
            allocation.setAgreedRentAmount(room.getRentAmount() != null ? room.getRentAmount() : BigDecimal.ZERO);
        }

        if (request.getAgreedDepositAmount() != null && request.getAgreedDepositAmount().compareTo(BigDecimal.ZERO) >= 0) {
            allocation.setAgreedDepositAmount(request.getAgreedDepositAmount());
        } else {
            allocation.setAgreedDepositAmount(room.getDepositAmount() != null ? room.getDepositAmount() : BigDecimal.ZERO);
        }

        if (request.getAgreedDepositBasis() != null && !request.getAgreedDepositBasis().isBlank()) {
            try {
                allocation.setAgreedDepositBasis(DepositBasis.valueOf(request.getAgreedDepositBasis().trim().toUpperCase()));
            } catch (Exception e) {
                allocation.setAgreedDepositBasis(room.getDepositBasis() != null ? room.getDepositBasis() : DepositBasis.PER_BED);
            }
        } else {
            allocation.setAgreedDepositBasis(room.getDepositBasis() != null ? room.getDepositBasis() : DepositBasis.PER_BED);
        }

        allocation.setCurrency(room.getCurrency() != null ? room.getCurrency() : "INR");
        allocation.setDepositPaid(Boolean.TRUE.equals(request.getDepositPaid()));
        allocation.setPassportPhotoUrl(request.getPassportPhotoUrl());
        allocation.setAadharCardUrl(request.getAadharCardUrl());
        allocation.setAadharNumber(request.getAadharNumber());
        allocation.setNotes(request.getNotes());

        RoomAllocation saved = allocationRepository.save(allocation);
        roomRepository.save(room);

        return toResponseDTO(saved);
    }

    @Transactional
    public AllocationResponseDTO checkout(Long allocationId) {
        RoomAllocation allocation = getHostelAllocationOrThrow(allocationId);
        allocation.setStatus(AllocationStatus.CHECKED_OUT);
        allocation.setCheckOutDate(LocalDate.now());
        RoomAllocation saved = allocationRepository.save(allocation);

        recalculateRoomVacancy(allocation.getRoom());
        return toResponseDTO(saved);
    }

    @Transactional
    public AllocationResponseDTO cancel(Long allocationId) {
        RoomAllocation allocation = getHostelAllocationOrThrow(allocationId);
        allocation.setStatus(AllocationStatus.CANCELLED);
        RoomAllocation saved = allocationRepository.save(allocation);

        recalculateRoomVacancy(allocation.getRoom());
        return toResponseDTO(saved);
    }

    @Transactional
    public AllocationResponseDTO toggleDepositPaid(Long allocationId, boolean paid) {
        RoomAllocation allocation = getHostelAllocationOrThrow(allocationId);
        allocation.setDepositPaid(paid);
        return toResponseDTO(allocationRepository.save(allocation));
    }

    public List<AllocationResponseDTO> getAllocationsForRoom(Long roomId) {
        User authUser = getAuthenticatedUserOrThrow();
        Room room = roomRepository.findByIdAndHostelId(roomId, authUser.getHostel().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
        return allocationRepository.findByRoomIdOrderByCreatedAtDesc(room.getId()).stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    public List<AllocationResponseDTO> getAllocationsForCurrentHostel() {
        User authUser = getAuthenticatedUserOrThrow();
        return allocationRepository.findByHostelId(authUser.getHostel().getId()).stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    private void recalculateRoomVacancy(Room room) {
        long activeCount = allocationRepository.countByRoomIdAndStatus(room.getId(), AllocationStatus.ACTIVE);
        boolean wholeRoomActive = allocationRepository.existsByRoomIdAndStatusAndAllocationType(
                room.getId(), AllocationStatus.ACTIVE, AllocationType.WHOLE_ROOM);

        if (wholeRoomActive) {
            room.setOccupiedBeds(room.getCapacity());
            room.setStatus(RoomStatus.OCCUPIED);
        } else {
            room.setOccupiedBeds((int) activeCount);
            if (activeCount == 0) {
                room.setStatus(RoomStatus.AVAILABLE);
            } else if (activeCount >= room.getCapacity()) {
                room.setStatus(RoomStatus.FULL);
            } else {
                room.setStatus(RoomStatus.OCCUPIED);
            }
        }
        roomRepository.save(room);
    }

    private RoomAllocation getHostelAllocationOrThrow(Long allocationId) {
        User authUser = getAuthenticatedUserOrThrow();
        RoomAllocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found with id: " + allocationId));
        if (!allocation.getRoom().getHostel().getId().equals(authUser.getHostel().getId())) {
            throw new AccessDeniedException("Access denied to allocation belonging to another property.");
        }
        return allocation;
    }

    private User getAuthenticatedUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new AccessDeniedException("No authenticated user found.");
        }
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        if (user.getHostel() == null) {
            throw new AccessDeniedException("Authenticated user is not associated with any hostel.");
        }
        Long hostelId = user.getHostel().getId();
        OwnerApplication latest = ownerApplications.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(hostelId).orElse(null);
        if (latest != null && latest.getStatus() != OwnerApplicationStatus.APPROVED) {
            throw new AccessDeniedException("This property is unavailable while owner application is pending approval.");
        }
        return user;
    }

    public List<AllocationResponseDTO> getMyAllocations() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new AccessDeniedException("No authenticated user found.");
        }
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));

        return allocationRepository.findByUserIdOrEmail(user.getId(), user.getEmail()).stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    private AllocationResponseDTO toResponseDTO(RoomAllocation a) {
        AllocationResponseDTO dto = new AllocationResponseDTO();
        dto.setId(a.getId());
        dto.setRoomId(a.getRoom().getId());
        dto.setRoomNumber(a.getRoom().getRoomNumber());
        dto.setAllocationType(a.getAllocationType().name());
        dto.setBedNumber(a.getBedNumber());
        dto.setOccupantName(a.getOccupantName());
        dto.setOccupantEmail(a.getOccupantEmail());
        dto.setOccupantPhone(a.getOccupantPhone());
        if (a.getUser() != null) dto.setUserId(a.getUser().getId());
        dto.setCheckInDate(a.getCheckInDate());
        dto.setCheckOutDate(a.getCheckOutDate());
        dto.setStatus(a.getStatus().name());
        dto.setAgreedRentAmount(a.getAgreedRentAmount());
        dto.setAgreedDepositAmount(a.getAgreedDepositAmount());
        dto.setAgreedDepositBasis(a.getAgreedDepositBasis() != null ? a.getAgreedDepositBasis().name() : "PER_BED");
        dto.setCurrency(a.getCurrency());
        dto.setDepositPaid(a.getDepositPaid());
        dto.setNotes(a.getNotes());
        dto.setPassportPhotoUrl(a.getPassportPhotoUrl());
        dto.setAadharCardUrl(a.getAadharCardUrl());
        dto.setAadharNumber(a.getAadharNumber());
        dto.setCreatedAt(a.getCreatedAt());

        if (a.getRoom() != null) {
            Room r = a.getRoom();
            dto.setRoomFloor(r.getFloor());
            dto.setRoomCapacity(r.getCapacity());
            dto.setOccupancyType(r.getOccupancyType() != null ? r.getOccupancyType().name() : null);
            dto.setRoomAmenities(r.getAmenities());
            dto.setRoomImageUrl(r.getImageUrl());
            if (r.getHostel() != null) {
                Hostel h = r.getHostel();
                dto.setHostelId(h.getId());
                dto.setHostelName(h.getName());
                dto.setHostelAddress(h.getAddress());
                dto.setOwnerName(h.getName());
                dto.setOwnerPhone(h.getPhone());
                dto.setOwnerEmail(h.getEmail());
            }
        }

        return dto;
    }
}
