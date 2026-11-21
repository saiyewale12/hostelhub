package com.hostelhub.service;

import com.hostelhub.dto.*;
import com.hostelhub.entity.*;
import com.hostelhub.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnquiryServiceTest {

    @Mock
    private EnquiryRepository enquiryRepository;

    @Mock
    private EnquiryMessageRepository messageRepository;

    @Mock
    private RentalProposalRepository proposalRepository;

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private RoomAllocationRepository allocationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private EnquiryService enquiryService;

    private User student;
    private User owner;
    private Hostel hostel;
    private Room room;

    @BeforeEach
    void setUp() {
        hostel = new Hostel("Sunrise Residency", "sunrise@example.com", "9876543210", "Pune, Maharashtra");
        hostel.setId(10L);

        student = new User("Aarav Mehta", "aarav@example.com", "hash", "9876500001", "STUDENT");
        student.setId(101L);

        owner = new User("Vikram Patil", "vikram@example.com", "hash", "9876500002", "OWNER");
        owner.setId(201L);
        owner.setHostel(hostel);

        room = new Room();
        room.setId(50L);
        room.setRoomNumber("101");
        room.setFloor(1);
        room.setCapacity(2);
        room.setOccupiedBeds(0);
        room.setMaintenanceBeds(0);
        room.setStatus(RoomStatus.AVAILABLE);
        room.setHostel(hostel);
        room.setRentAmount(new BigDecimal("7000.00"));
        room.setDepositAmount(new BigDecimal("12000.00"));
        room.setDepositBasis(DepositBasis.PER_BED);
        room.setApprovalStatus(RoomApprovalStatus.APPROVED);
        room.setPublicationStatus(RoomPublicationStatus.PUBLISHED);
    }

    @Test
    void testCreateEnquiry_Success() {
        when(roomRepository.findById(50L)).thenReturn(Optional.of(room));
        when(enquiryRepository.existsByStudentIdAndRoomIdAndStatusIn(eq(101L), eq(50L), any())).thenReturn(false);
        when(enquiryRepository.save(any(Enquiry.class))).thenAnswer(invocation -> {
            Enquiry e = invocation.getArgument(0);
            e.setId(1L);
            return e;
        });

        EnquiryCreateRequest req = new EnquiryCreateRequest(50L, 1, LocalDate.now().plusDays(7), "Interested in double sharing room.");
        EnquiryResponseDTO res = enquiryService.createEnquiry(student, req);

        assertNotNull(res);
        assertEquals(1L, res.getId());
        assertEquals("101", res.getRoomNumber());
        assertEquals(EnquiryStatus.NEW, res.getStatus());
        assertEquals(new BigDecimal("7000.00"), res.getListedRentAmount());
        assertEquals(new BigDecimal("12000.00"), res.getListedDepositAmount());
        // Verify vacancy is NOT deducted on enquiry
        assertEquals(0, room.getOccupiedBeds());
        verify(messageRepository, atLeastOnce()).save(any(EnquiryMessage.class));
    }

    @Test
    void testCreateEnquiry_ZeroVacancy_ThrowsConflict() {
        room.setOccupiedBeds(2); // Room is full!
        when(roomRepository.findById(50L)).thenReturn(Optional.of(room));

        EnquiryCreateRequest req = new EnquiryCreateRequest(50L, 1, LocalDate.now().plusDays(7), "Need a bed.");
        assertThrows(ResponseStatusException.class, () -> enquiryService.createEnquiry(student, req));
    }

    @Test
    void testCreateEnquiry_DuplicateActiveEnquiry_ThrowsConflict() {
        when(roomRepository.findById(50L)).thenReturn(Optional.of(room));
        when(enquiryRepository.existsByStudentIdAndRoomIdAndStatusIn(eq(101L), eq(50L), any())).thenReturn(true);

        EnquiryCreateRequest req = new EnquiryCreateRequest(50L, 1, LocalDate.now().plusDays(7), "Need a bed.");
        assertThrows(ResponseStatusException.class, () -> enquiryService.createEnquiry(student, req));
    }

    @Test
    void testCreateProposal_Success() {
        Enquiry enquiry = new Enquiry();
        enquiry.setId(1L);
        enquiry.setReferenceNumber("ENQ-20261028-1111");
        enquiry.setStudent(student);
        enquiry.setRoom(room);
        enquiry.setHostel(hostel);
        enquiry.setStatus(EnquiryStatus.UNDER_DISCUSSION);

        when(enquiryRepository.findById(1L)).thenReturn(Optional.of(enquiry));
        when(proposalRepository.findByEnquiryIdOrderByVersionDesc(1L)).thenReturn(Collections.emptyList());
        when(proposalRepository.save(any(RentalProposal.class))).thenAnswer(inv -> {
            RentalProposal p = inv.getArgument(0);
            p.setId(10L);
            return p;
        });

        RentalProposalRequest req = new RentalProposalRequest(
                new BigDecimal("6500.00"),
                new BigDecimal("10000.00"),
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                new BigDecimal("500.00"),
                "INR",
                LocalDate.now().plusDays(10),
                1,
                "Includes electricity and Wi-Fi."
        );

        RentalProposalResponseDTO proposalRes = enquiryService.createProposal(owner, 1L, req);

        assertNotNull(proposalRes);
        assertEquals(1, proposalRes.version());
        assertEquals(new BigDecimal("6500.00"), proposalRes.monthlyRent());
        assertEquals(EnquiryStatus.AWAITING_STUDENT_ACCEPTANCE, enquiry.getStatus());
        assertEquals(new BigDecimal("6500.00"), enquiry.getProposedRentAmount());
        assertEquals(new BigDecimal("10000.00"), enquiry.getProposedDepositAmount());
    }

    @Test
    void testRespondToProposal_Accept_AwaitingOwnerConfirmation() {
        Enquiry enquiry = new Enquiry();
        enquiry.setId(1L);
        enquiry.setReferenceNumber("ENQ-20261028-1111");
        enquiry.setStudent(student);
        enquiry.setRoom(room);
        enquiry.setHostel(hostel);
        enquiry.setStatus(EnquiryStatus.AWAITING_STUDENT_ACCEPTANCE);

        RentalProposal proposal = new RentalProposal();
        proposal.setId(10L);
        proposal.setEnquiry(enquiry);
        proposal.setVersion(1);
        proposal.setMonthlyRent(new BigDecimal("6500.00"));
        proposal.setSecurityDeposit(new BigDecimal("10000.00"));
        proposal.setStatus(ProposalStatus.PENDING);

        when(enquiryRepository.findById(1L)).thenReturn(Optional.of(enquiry));
        when(proposalRepository.findByIdAndEnquiryId(10L, 1L)).thenReturn(Optional.of(proposal));
        when(enquiryRepository.save(any(Enquiry.class))).thenAnswer(inv -> inv.getArgument(0));

        ProposalActionRequest req = new ProposalActionRequest("ACCEPT", "Agreed with terms.", "/api/discovery/documents/passport.jpg", "/api/discovery/documents/aadhar.pdf", "123456789012");
        EnquiryResponseDTO res = enquiryService.respondToProposal(student, 1L, 10L, req);

        assertEquals(EnquiryStatus.AWAITING_OWNER_CONFIRMATION, res.getStatus());
        assertEquals(ProposalStatus.ACCEPTED, proposal.getStatus());
        assertEquals(new BigDecimal("6500.00"), res.getFinalAgreedRent());
        assertEquals(new BigDecimal("10000.00"), res.getFinalAgreedDeposit());
    }

    @Test
    void testConfirmAdmission_AtomicVacancyDeduction_Success() {
        Enquiry enquiry = new Enquiry();
        enquiry.setId(1L);
        enquiry.setReferenceNumber("ENQ-20261028-1111");
        enquiry.setStudent(student);
        enquiry.setRoom(room);
        enquiry.setHostel(hostel);
        enquiry.setRequestedBeds(1);
        enquiry.setPreferredMoveInDate(LocalDate.now().plusDays(5));
        enquiry.setFinalAgreedRent(new BigDecimal("6500.00"));
        enquiry.setFinalAgreedDeposit(new BigDecimal("10000.00"));
        enquiry.setStatus(EnquiryStatus.AWAITING_OWNER_CONFIRMATION);

        when(enquiryRepository.findById(1L)).thenReturn(Optional.of(enquiry));
        when(roomRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(room));
        when(allocationRepository.existsByRoomIdAndUserIdAndStatus(50L, 101L, AllocationStatus.ACTIVE)).thenReturn(false);
        when(allocationRepository.findByRoomIdAndStatus(50L, AllocationStatus.ACTIVE)).thenReturn(Collections.emptyList());
        when(allocationRepository.save(any(RoomAllocation.class))).thenAnswer(inv -> {
            RoomAllocation a = inv.getArgument(0);
            a.setId(99L);
            return a;
        });
        when(enquiryRepository.save(any(Enquiry.class))).thenAnswer(inv -> inv.getArgument(0));

        AdmissionConfirmationRequest req = new AdmissionConfirmationRequest(true, "Deposit paid via UPI.");
        EnquiryResponseDTO res = enquiryService.confirmAdmission(owner, 1L, req);

        assertNotNull(res);
        assertEquals(EnquiryStatus.ADMISSION_CONFIRMED, res.getStatus());
        assertEquals(99L, res.getAllocationId());

        // Verify vacancy was deducted atomically!
        assertEquals(1, room.getOccupiedBeds());
        assertEquals(RoomStatus.OCCUPIED, room.getStatus());
    }

    @Test
    void testConfirmAdmission_LastBedDeduction_RoomBecomesFullAndAutoCloses() {
        room.setOccupiedBeds(1); // 1 of 2 beds already occupied

        Enquiry enquiry = new Enquiry();
        enquiry.setId(1L);
        enquiry.setReferenceNumber("ENQ-20261028-1111");
        enquiry.setStudent(student);
        enquiry.setRoom(room);
        enquiry.setHostel(hostel);
        enquiry.setRequestedBeds(1);
        enquiry.setPreferredMoveInDate(LocalDate.now().plusDays(5));
        enquiry.setFinalAgreedRent(new BigDecimal("6500.00"));
        enquiry.setFinalAgreedDeposit(new BigDecimal("10000.00"));
        enquiry.setStatus(EnquiryStatus.AWAITING_OWNER_CONFIRMATION);

        when(enquiryRepository.findById(1L)).thenReturn(Optional.of(enquiry));
        when(roomRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(room));
        when(allocationRepository.existsByRoomIdAndUserIdAndStatus(50L, 101L, AllocationStatus.ACTIVE)).thenReturn(false);
        when(allocationRepository.findByRoomIdAndStatus(50L, AllocationStatus.ACTIVE)).thenReturn(Collections.emptyList());
        when(allocationRepository.save(any(RoomAllocation.class))).thenAnswer(inv -> {
            RoomAllocation a = inv.getArgument(0);
            a.setId(100L);
            return a;
        });
        when(enquiryRepository.save(any(Enquiry.class))).thenAnswer(inv -> inv.getArgument(0));

        AdmissionConfirmationRequest req = new AdmissionConfirmationRequest(true, "Deposit paid.");
        enquiryService.confirmAdmission(owner, 1L, req);

        // All 2 beds now occupied: room status MUST become FULL
        assertEquals(2, room.getOccupiedBeds());
        assertEquals(RoomStatus.FULL, room.getStatus());
        assertEquals(0, room.getAvailableVacancies());
    }

    @Test
    void testConfirmAdmission_InsufficientCapacity_ThrowsConflict() {
        room.setOccupiedBeds(2); // Room is completely full

        Enquiry enquiry = new Enquiry();
        enquiry.setId(1L);
        enquiry.setStudent(student);
        enquiry.setRoom(room);
        enquiry.setHostel(hostel);
        enquiry.setRequestedBeds(1);
        enquiry.setStatus(EnquiryStatus.AWAITING_OWNER_CONFIRMATION);

        when(enquiryRepository.findById(1L)).thenReturn(Optional.of(enquiry));
        when(roomRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(room));

        AdmissionConfirmationRequest req = new AdmissionConfirmationRequest(false, null);
        assertThrows(ResponseStatusException.class, () -> enquiryService.confirmAdmission(owner, 1L, req));
    }

    @Test
    void testRejectEnquiry_Success() {
        Enquiry enquiry = new Enquiry();
        enquiry.setId(1L);
        enquiry.setReferenceNumber("ENQ-20261028-1111");
        enquiry.setStudent(student);
        enquiry.setRoom(room);
        enquiry.setHostel(hostel);
        enquiry.setStatus(EnquiryStatus.UNDER_DISCUSSION);

        when(enquiryRepository.findById(1L)).thenReturn(Optional.of(enquiry));
        when(enquiryRepository.save(any(Enquiry.class))).thenAnswer(inv -> inv.getArgument(0));

        EnquiryResponseDTO res = enquiryService.rejectEnquiry(owner, 1L, "Room no longer suitable for occupancy request.");

        assertEquals(EnquiryStatus.REJECTED, res.getStatus());
        verify(messageRepository, atLeastOnce()).save(any(EnquiryMessage.class));
        verify(notificationService).createNotification(eq(student), anyString(), anyString(), eq("ENQUIRY_REJECTED"), anyString());
    }
}
