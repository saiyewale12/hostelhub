package com.hostelhub.service;

import com.hostelhub.dto.RoomCapacityAdjustmentDTO;
import com.hostelhub.dto.RoomCapacityAdjustmentRequest;
import com.hostelhub.dto.RoomCapacityResponseDTO;
import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.Room;
import com.hostelhub.entity.RoomCapacityAdjustment;
import com.hostelhub.entity.RoomStatus;
import com.hostelhub.entity.User;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.RoomCapacityAdjustmentRepository;
import com.hostelhub.repository.RoomRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoomCapacityService {

    private final RoomRepository roomRepository;
    private final RoomCapacityAdjustmentRepository adjustmentRepository;
    private final NotificationService notificationService;

    public RoomCapacityService(RoomRepository roomRepository,
                               RoomCapacityAdjustmentRepository adjustmentRepository,
                               NotificationService notificationService) {
        this.roomRepository = roomRepository;
        this.adjustmentRepository = adjustmentRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public RoomCapacityResponseDTO getCapacityBreakdown(User user, Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
        validateHostelAccess(user, room.getHostel());

        return buildResponseDTO(room);
    }

    @Transactional
    public RoomCapacityResponseDTO adjustCapacity(User user, Long roomId, RoomCapacityAdjustmentRequest request) {
        Room room = roomRepository.findByIdForUpdate(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
        validateHostelAccess(user, room.getHostel());

        int prevCap = room.getCapacity();
        int prevMnt = room.getMaintenanceBeds();
        int newCap = request.newCapacity();
        int newMnt = request.maintenanceBeds() != null ? Math.max(0, request.maintenanceBeds()) : prevMnt;

        if (newCap < room.getOccupiedBeds()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Total capacity (" + newCap + ") cannot be reduced below current confirmed occupants ("
                            + room.getOccupiedBeds() + ").");
        }

        if (room.getOccupiedBeds() + newMnt > newCap) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Total occupied beds (" + room.getOccupiedBeds() + ") plus maintenance beds ("
                            + newMnt + ") exceeds total room capacity (" + newCap + ").");
        }

        // Record audit adjustment
        RoomCapacityAdjustment adjustment = new RoomCapacityAdjustment();
        adjustment.setRoom(room);
        adjustment.setAdjustedByUser(user);
        adjustment.setPreviousCapacity(prevCap);
        adjustment.setNewCapacity(newCap);
        adjustment.setPreviousMaintenanceBeds(prevMnt);
        adjustment.setNewMaintenanceBeds(newMnt);
        adjustment.setReason(request.reason().trim());
        adjustmentRepository.save(adjustment);

        // Update room
        room.setCapacity(newCap);
        room.setMaintenanceBeds(newMnt);

        int vacant = room.getAvailableVacancies();
        if (vacant == 0) {
            room.setStatus(RoomStatus.FULL);
        } else if (room.getOccupiedBeds() > 0) {
            room.setStatus(RoomStatus.OCCUPIED);
        } else {
            room.setStatus(RoomStatus.AVAILABLE);
        }

        Room saved = roomRepository.save(room);

        notificationService.createNotification(
                user,
                "Capacity Adjusted: Room " + room.getRoomNumber(),
                "Capacity set to " + newCap + " beds (" + newMnt + " in maintenance). Available: " + vacant,
                "ROOM_CAPACITY",
                "/owner/rooms"
        );

        return buildResponseDTO(saved);
    }

    private void validateHostelAccess(User user, Hostel hostel) {
        if ("SUPER_ADMIN".equalsIgnoreCase(user.getRole()) || "ADMIN".equalsIgnoreCase(user.getRole())) {
            return;
        }
        if (user.getHostel() == null || !user.getHostel().getId().equals(hostel.getId())) {
            throw new AccessDeniedException("You do not have permission to manage capacity for this hostel.");
        }
    }

    private RoomCapacityResponseDTO buildResponseDTO(Room room) {
        List<RoomCapacityAdjustmentDTO> history = adjustmentRepository.findByRoomIdOrderByCreatedAtDesc(room.getId())
                .stream()
                .map(a -> new RoomCapacityAdjustmentDTO(
                        a.getId(),
                        a.getAdjustedByUser().getId(),
                        a.getAdjustedByUser().getName(),
                        a.getPreviousCapacity(),
                        a.getNewCapacity(),
                        a.getPreviousMaintenanceBeds(),
                        a.getNewMaintenanceBeds(),
                        a.getReason(),
                        a.getCreatedAt()
                ))
                .collect(Collectors.toList());

        int vacant = room.getAvailableVacancies();
        boolean adActive = room.getStatus() != RoomStatus.FULL && room.getStatus() != RoomStatus.MAINTENANCE && vacant > 0
                && room.getApprovalStatus() != null && "APPROVED".equalsIgnoreCase(room.getApprovalStatus().name())
                && room.getPublicationStatus() != null && "PUBLISHED".equalsIgnoreCase(room.getPublicationStatus().name());

        return new RoomCapacityResponseDTO(
                room.getId(),
                room.getRoomNumber(),
                room.getFloor(),
                room.getCapacity(),
                room.getOccupiedBeds(),
                room.getMaintenanceBeds(),
                vacant,
                room.getStatus(),
                room.getApprovalStatus() != null ? room.getApprovalStatus().name() : "APPROVED",
                room.getPublicationStatus() != null ? room.getPublicationStatus().name() : "PUBLISHED",
                adActive,
                history
        );
    }
}
