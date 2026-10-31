package com.hostelhub.service;

import com.hostelhub.dto.AllocationRequestDTO;
import com.hostelhub.dto.AllocationResponseDTO;
import com.hostelhub.entity.*;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.RoomAllocationRepository;
import com.hostelhub.repository.RoomRepository;
import com.hostelhub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AllocationServiceTest {

    @Mock
    private RoomAllocationRepository allocationRepository;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private OwnerApplicationRepository ownerApplications;

    @InjectMocks
    private AllocationService allocationService;

    private User owner;
    private Hostel hostel;
    private Room room;

    @BeforeEach
    void setUp() {
        hostel = new Hostel();
        hostel.setId(10L);
        hostel.setName("Sunrise PG");

        owner = new User();
        owner.setId(1L);
        owner.setEmail("owner@sunrise.com");
        owner.setName("Mr. Owner");
        owner.setRole("ROOM_OWNER");
        owner.setHostel(hostel);

        room = new Room();
        room.setId(101L);
        room.setRoomNumber("101");
        room.setFloor(1);
        room.setCapacity(2);
        room.setOccupiedBeds(0);
        room.setStatus(RoomStatus.AVAILABLE);
        room.setHostel(hostel);
        room.setRentAmount(new BigDecimal("6000.00"));
        room.setDepositAmount(new BigDecimal("10000.00"));
        room.setDepositBasis(DepositBasis.PER_BED);
        room.setCurrency("INR");

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(owner.getEmail(), "password", Collections.emptyList())
        );
        lenient().when(userRepository.findByEmail(owner.getEmail())).thenReturn(Optional.of(owner));
    }

    @Test
    void testIndividualBedAllocationSuccess() {
        when(roomRepository.findByIdAndHostelId(101L, 10L)).thenReturn(Optional.of(room));
        when(allocationRepository.countByRoomIdAndStatus(101L, AllocationStatus.ACTIVE)).thenReturn(0L);
        when(allocationRepository.existsByRoomIdAndStatusAndAllocationType(101L, AllocationStatus.ACTIVE, AllocationType.WHOLE_ROOM)).thenReturn(false);
        when(allocationRepository.existsByRoomIdAndBedNumberAndStatus(101L, 1, AllocationStatus.ACTIVE)).thenReturn(false);
        when(allocationRepository.save(any(RoomAllocation.class))).thenAnswer(i -> {
            RoomAllocation a = i.getArgument(0);
            a.setId(501L);
            return a;
        });

        AllocationRequestDTO request = new AllocationRequestDTO();
        request.setRoomId(101L);
        request.setAllocationType("BED");
        request.setBedNumber(1);
        request.setOccupantName("Alice Smith");
        request.setOccupantEmail("alice@example.com");

        AllocationResponseDTO response = allocationService.createAllocation(request);

        assertNotNull(response);
        assertEquals("BED", response.getAllocationType());
        assertEquals(1, response.getBedNumber());
        assertEquals("Alice Smith", response.getOccupantName());
        assertEquals(new BigDecimal("6000.00"), response.getAgreedRentAmount());
        assertEquals(new BigDecimal("10000.00"), response.getAgreedDepositAmount());
        assertEquals("PER_BED", response.getAgreedDepositBasis());
        assertFalse(response.getDepositPaid());

        // Verify vacancy updated
        assertEquals(1, room.getOccupiedBeds());
        assertEquals(RoomStatus.OCCUPIED, room.getStatus());
    }

    @Test
    void testWholeRoomAllocationSuccess() {
        when(roomRepository.findByIdAndHostelId(101L, 10L)).thenReturn(Optional.of(room));
        when(allocationRepository.countByRoomIdAndStatus(101L, AllocationStatus.ACTIVE)).thenReturn(0L);
        when(allocationRepository.save(any(RoomAllocation.class))).thenAnswer(i -> {
            RoomAllocation a = i.getArgument(0);
            a.setId(502L);
            return a;
        });

        AllocationRequestDTO request = new AllocationRequestDTO();
        request.setRoomId(101L);
        request.setAllocationType("WHOLE_ROOM");
        request.setOccupantName("Bob Group");
        request.setDepositPaid(true);

        AllocationResponseDTO response = allocationService.createAllocation(request);

        assertNotNull(response);
        assertEquals("WHOLE_ROOM", response.getAllocationType());
        assertNull(response.getBedNumber());
        assertTrue(response.getDepositPaid());

        // Whole room marks all beds occupied
        assertEquals(2, room.getOccupiedBeds());
        assertEquals(RoomStatus.OCCUPIED, room.getStatus());
    }

    @Test
    void testWholeRoomAllocationFailsIfBedAllocationActive() {
        when(roomRepository.findByIdAndHostelId(101L, 10L)).thenReturn(Optional.of(room));
        when(allocationRepository.countByRoomIdAndStatus(101L, AllocationStatus.ACTIVE)).thenReturn(1L);

        AllocationRequestDTO request = new AllocationRequestDTO();
        request.setRoomId(101L);
        request.setAllocationType("WHOLE_ROOM");
        request.setOccupantName("Bob Group");

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                allocationService.createAllocation(request));
        assertTrue(ex.getReason().contains("active bed allocations"));
    }

    @Test
    void testBedAllocationFailsIfWholeRoomActive() {
        when(roomRepository.findByIdAndHostelId(101L, 10L)).thenReturn(Optional.of(room));
        when(allocationRepository.countByRoomIdAndStatus(101L, AllocationStatus.ACTIVE)).thenReturn(1L);
        when(allocationRepository.existsByRoomIdAndStatusAndAllocationType(101L, AllocationStatus.ACTIVE, AllocationType.WHOLE_ROOM)).thenReturn(true);

        AllocationRequestDTO request = new AllocationRequestDTO();
        request.setRoomId(101L);
        request.setAllocationType("BED");
        request.setBedNumber(1);
        request.setOccupantName("Charlie");

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                allocationService.createAllocation(request));
        assertTrue(ex.getReason().contains("allocated as a whole-room booking"));
    }

    @Test
    void testBedAllocationFailsIfBedAlreadyOccupied() {
        when(roomRepository.findByIdAndHostelId(101L, 10L)).thenReturn(Optional.of(room));
        when(allocationRepository.countByRoomIdAndStatus(101L, AllocationStatus.ACTIVE)).thenReturn(1L);
        when(allocationRepository.existsByRoomIdAndStatusAndAllocationType(101L, AllocationStatus.ACTIVE, AllocationType.WHOLE_ROOM)).thenReturn(false);
        when(allocationRepository.existsByRoomIdAndBedNumberAndStatus(101L, 1, AllocationStatus.ACTIVE)).thenReturn(true);

        AllocationRequestDTO request = new AllocationRequestDTO();
        request.setRoomId(101L);
        request.setAllocationType("BED");
        request.setBedNumber(1);
        request.setOccupantName("Charlie");

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                allocationService.createAllocation(request));
        assertTrue(ex.getReason().contains("already actively occupied"));
    }

    @Test
    void testCheckoutRecalculatesVacancy() {
        RoomAllocation alloc = new RoomAllocation();
        alloc.setId(501L);
        alloc.setRoom(room);
        alloc.setStatus(AllocationStatus.ACTIVE);
        room.setOccupiedBeds(1);
        room.setStatus(RoomStatus.OCCUPIED);

        when(allocationRepository.findById(501L)).thenReturn(Optional.of(alloc));
        when(allocationRepository.save(any(RoomAllocation.class))).thenReturn(alloc);
        // After checkout, 0 active allocations
        when(allocationRepository.countByRoomIdAndStatus(101L, AllocationStatus.ACTIVE)).thenReturn(0L);

        AllocationResponseDTO response = allocationService.checkout(501L);

        assertEquals("CHECKED_OUT", response.getStatus());
        assertEquals(0, room.getOccupiedBeds());
        assertEquals(RoomStatus.AVAILABLE, room.getStatus());
    }
}
