package com.hostelhub.service;

import com.hostelhub.dto.RoomCapacityAdjustmentRequest;
import com.hostelhub.dto.RoomCapacityResponseDTO;
import com.hostelhub.entity.*;
import com.hostelhub.repository.RoomCapacityAdjustmentRepository;
import com.hostelhub.repository.RoomRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RoomCapacityServiceTest {

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private RoomCapacityAdjustmentRepository adjustmentRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private RoomCapacityService roomCapacityService;

    private User owner;
    private Hostel hostel;
    private Room room;

    @BeforeEach
    void setUp() {
        hostel = new Hostel("Sunrise Residency", "sunrise@example.com", "9876543210", "Pune");
        hostel.setId(10L);

        owner = new User("Vikram Patil", "vikram@example.com", "hash", "9876500002", "OWNER");
        owner.setId(201L);
        owner.setHostel(hostel);

        room = new Room();
        room.setId(50L);
        room.setRoomNumber("101");
        room.setFloor(1);
        room.setCapacity(4);
        room.setOccupiedBeds(2);
        room.setMaintenanceBeds(0);
        room.setStatus(RoomStatus.OCCUPIED);
        room.setHostel(hostel);
        room.setApprovalStatus(RoomApprovalStatus.APPROVED);
        room.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
    }

    @Test
    void testGetCapacityBreakdown_CalculatesVacanciesAccurately() {
        when(roomRepository.findById(50L)).thenReturn(Optional.of(room));
        when(adjustmentRepository.findByRoomIdOrderByCreatedAtDesc(50L)).thenReturn(Collections.emptyList());

        RoomCapacityResponseDTO breakdown = roomCapacityService.getCapacityBreakdown(owner, 50L);

        assertEquals(4, breakdown.totalCapacity());
        assertEquals(2, breakdown.confirmedOccupiedBeds());
        assertEquals(0, breakdown.maintenanceBeds());
        assertEquals(2, breakdown.availableVacancies());
        assertTrue(breakdown.advertisementActive());
    }

    @Test
    void testAdjustCapacity_IncreaseCapacity_Success() {
        when(roomRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(room));
        when(roomRepository.save(any(Room.class))).thenAnswer(inv -> inv.getArgument(0));
        when(adjustmentRepository.findByRoomIdOrderByCreatedAtDesc(50L)).thenReturn(Collections.emptyList());

        RoomCapacityAdjustmentRequest req = new RoomCapacityAdjustmentRequest(6, 1, "Added extra bunk bed; 1 bed reserved for repair.");
        RoomCapacityResponseDTO updated = roomCapacityService.adjustCapacity(owner, 50L, req);

        assertEquals(6, updated.totalCapacity());
        assertEquals(2, updated.confirmedOccupiedBeds());
        assertEquals(1, updated.maintenanceBeds());
        // Available: 6 - 2 - 1 = 3
        assertEquals(3, updated.availableVacancies());
        verify(adjustmentRepository).save(any(RoomCapacityAdjustment.class));
    }

    @Test
    void testAdjustCapacity_BelowCurrentOccupants_ThrowsBadRequest() {
        when(roomRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(room));

        // Attempting to set capacity to 1 when 2 confirmed occupants exist!
        RoomCapacityAdjustmentRequest req = new RoomCapacityAdjustmentRequest(1, 0, "Downsizing room.");
        assertThrows(ResponseStatusException.class, () -> roomCapacityService.adjustCapacity(owner, 50L, req));
    }

    @Test
    void testAdjustCapacity_OccupantsPlusMaintenanceExceedsCapacity_ThrowsBadRequest() {
        when(roomRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(room));

        // Capacity 4, 2 occupants, trying to set 3 maintenance beds (2 + 3 = 5 > 4)
        RoomCapacityAdjustmentRequest req = new RoomCapacityAdjustmentRequest(4, 3, "Maintenance.");
        assertThrows(ResponseStatusException.class, () -> roomCapacityService.adjustCapacity(owner, 50L, req));
    }
}
