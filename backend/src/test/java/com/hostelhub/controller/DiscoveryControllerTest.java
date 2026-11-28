package com.hostelhub.controller;

import com.hostelhub.entity.*;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.RoomRepository;
import com.hostelhub.service.DocumentStorage;
import com.hostelhub.service.HostelService;
import com.hostelhub.service.RoomPhotoStorage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DiscoveryControllerTest {

    @Mock
    private HostelService hostelService;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private OwnerApplicationRepository ownerApplicationRepository;
    @Mock
    private RoomPhotoStorage roomPhotoStorage;
    @Mock
    private DocumentStorage documentStorage;

    @InjectMocks
    private DiscoveryController discoveryController;

    private Hostel hostel;
    private Room availableRoom;
    private Room fullRoom;
    private Room zeroVacancyOccupiedRoom;

    @BeforeEach
    void setUp() {
        hostel = new Hostel("Sunrise Hostel", "info@sunrise.com", "9876543210", "Pune");
        hostel.setId(1L);

        availableRoom = new Room();
        availableRoom.setId(101L);
        availableRoom.setRoomNumber("101");
        availableRoom.setFloor(1);
        availableRoom.setCapacity(2);
        availableRoom.setOccupiedBeds(1);
        availableRoom.setStatus(RoomStatus.OCCUPIED);
        availableRoom.setApprovalStatus(RoomApprovalStatus.APPROVED);
        availableRoom.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
        availableRoom.setRentAmount(new BigDecimal("6000"));
        availableRoom.setHostel(hostel);

        fullRoom = new Room();
        fullRoom.setId(102L);
        fullRoom.setRoomNumber("102");
        fullRoom.setFloor(1);
        fullRoom.setCapacity(2);
        fullRoom.setOccupiedBeds(2);
        fullRoom.setStatus(RoomStatus.FULL);
        fullRoom.setApprovalStatus(RoomApprovalStatus.APPROVED);
        fullRoom.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
        fullRoom.setRentAmount(new BigDecimal("6000"));
        fullRoom.setHostel(hostel);

        zeroVacancyOccupiedRoom = new Room();
        zeroVacancyOccupiedRoom.setId(103L);
        zeroVacancyOccupiedRoom.setRoomNumber("103");
        zeroVacancyOccupiedRoom.setFloor(1);
        zeroVacancyOccupiedRoom.setCapacity(2);
        zeroVacancyOccupiedRoom.setOccupiedBeds(2);
        zeroVacancyOccupiedRoom.setStatus(RoomStatus.OCCUPIED);
        zeroVacancyOccupiedRoom.setApprovalStatus(RoomApprovalStatus.APPROVED);
        zeroVacancyOccupiedRoom.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
        zeroVacancyOccupiedRoom.setRentAmount(new BigDecimal("6000"));
        zeroVacancyOccupiedRoom.setHostel(hostel);
    }

    @Test
    void testGetAvailableRooms_ExcludesFulfilledRooms() {
        when(roomRepository.findAll()).thenReturn(List.of(availableRoom, fullRoom, zeroVacancyOccupiedRoom));
        when(ownerApplicationRepository.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(1L)).thenReturn(Optional.empty());

        ResponseEntity<List<DiscoveryController.RoomListing>> response = discoveryController.getAvailableRooms();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals(101L, response.getBody().get(0).id());
    }

    @Test
    void testGetHostelRooms_ExcludesFulfilledRooms() {
        when(hostelService.getHostelById(1L)).thenReturn(hostel);
        when(ownerApplicationRepository.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(1L)).thenReturn(Optional.empty());
        when(roomRepository.findByHostelId(1L)).thenReturn(List.of(availableRoom, fullRoom, zeroVacancyOccupiedRoom));

        ResponseEntity<List<DiscoveryController.RoomListing>> response = discoveryController.getHostelRooms(1L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals(101L, response.getBody().get(0).id());
    }

    @Test
    void testGetRoom_Returns404WhenRoomIsFulfilled() {
        when(roomRepository.findById(102L)).thenReturn(Optional.of(fullRoom));

        ResponseEntity<DiscoveryController.RoomListing> response = discoveryController.getRoom(102L);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }
}

