package com.hostelhub.service;

import com.hostelhub.dto.*;
import com.hostelhub.entity.*;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;
    private final EnquiryMessageRepository messageRepository;
    private final RentalProposalRepository proposalRepository;
    private final RoomRepository roomRepository;
    private final RoomAllocationRepository allocationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    private static final SecureRandom RANDOM = new SecureRandom();

    public EnquiryService(EnquiryRepository enquiryRepository,
                          EnquiryMessageRepository messageRepository,
                          RentalProposalRepository proposalRepository,
                          RoomRepository roomRepository,
                          RoomAllocationRepository allocationRepository,
                          UserRepository userRepository,
                          NotificationService notificationService) {
        this.enquiryRepository = enquiryRepository;
        this.messageRepository = messageRepository;
        this.proposalRepository = proposalRepository;
        this.roomRepository = roomRepository;
        this.allocationRepository = allocationRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public EnquiryResponseDTO createEnquiry(User student, EnquiryCreateRequest request) {
        Room room = roomRepository.findById(request.roomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.roomId()));

        Hostel hostel = room.getHostel();
        if (hostel == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Room does not belong to a valid hostel.");
        }

        // Check if room is available
        if (room.getStatus() == RoomStatus.MAINTENANCE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Room is currently under maintenance and not accepting enquiries.");
        }

        int availableVacancies = room.getAvailableVacancies();
        if (availableVacancies < request.requestedBeds()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This room does not have enough available vacancies (" + availableVacancies + " available, "
                            + request.requestedBeds() + " requested).");
        }

        // Prevent accidental duplicate active enquiries from the same student on the same room
        List<EnquiryStatus> activeStatuses = List.of(
                EnquiryStatus.NEW,
                EnquiryStatus.IN_DISCUSSION,
                EnquiryStatus.UNDER_DISCUSSION,
                EnquiryStatus.TERMS_PROPOSED,
                EnquiryStatus.AWAITING_STUDENT_ACCEPTANCE,
                EnquiryStatus.ACCEPTED,
                EnquiryStatus.AWAITING_OWNER_CONFIRMATION
        );
        if (enquiryRepository.existsByStudentIdAndRoomIdAndStatusIn(student.getId(), room.getId(), activeStatuses)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "You already have an active enquiry for this room. Please open 'My Enquiries' to continue your discussion.");
        }

        // Generate unique reference number: ENQ-YYYYMMDD-XXXX
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randPart = String.format("%04d", RANDOM.nextInt(10000));
        String referenceNumber = "ENQ-" + datePart + "-" + randPart;

        Enquiry enquiry = new Enquiry();
        enquiry.setReferenceNumber(referenceNumber);
        enquiry.setStudent(student);
        enquiry.setRoom(room);
        enquiry.setHostel(hostel);
        enquiry.setRequestedBeds(request.requestedBeds());
        enquiry.setPreferredMoveInDate(request.preferredMoveInDate());
        enquiry.setMessage(request.message());
        enquiry.setStatus(EnquiryStatus.NEW);
        enquiry.setListedRentAmount(room.getRentAmount() != null ? room.getRentAmount() : BigDecimal.ZERO);
        enquiry.setListedDepositAmount(room.getDepositAmount() != null ? room.getDepositAmount() : BigDecimal.ZERO);

        Enquiry saved = enquiryRepository.save(enquiry);

        // Record initial system event
        EnquiryMessage sysMsg = new EnquiryMessage();
        sysMsg.setEnquiry(saved);
        sysMsg.setSender(student);
        sysMsg.setSenderName("System");
        sysMsg.setSenderRole("SYSTEM");
        sysMsg.setMessageType(EnquiryMessageType.SYSTEM);
        sysMsg.setContent("Enquiry #" + referenceNumber + " created by " + student.getName()
                + " for " + request.requestedBeds() + " bed(s). Preferred move-in: " + request.preferredMoveInDate());
        messageRepository.save(sysMsg);

        // Record initial student message if provided
        if (request.message() != null && !request.message().isBlank()) {
            EnquiryMessage studentMsg = new EnquiryMessage();
            studentMsg.setEnquiry(saved);
            studentMsg.setSender(student);
            studentMsg.setSenderName(student.getName());
            studentMsg.setSenderRole(student.getRole());
            studentMsg.setMessageType(EnquiryMessageType.CHAT);
            studentMsg.setContent(request.message().trim());
            messageRepository.save(studentMsg);
        }

        // Notify property owner(s)
        List<User> owners = userRepository.findByHostelId(hostel.getId()).stream()
                .filter(u -> Role.isOwner(u.getRole()))
                .toList();
        for (User owner : owners) {
            notificationService.createNotification(
                    owner,
                    "New Student Enquiry: Room " + room.getRoomNumber(),
                    student.getName() + " has enquired for Room " + room.getRoomNumber() + " (" + request.requestedBeds() + " beds). Ref: " + referenceNumber,
                    "ENQUIRY_NEW",
                    "/owner/enquiries"
            );
        }

        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<EnquiryResponseDTO> listForStudent(User student) {
        return enquiryRepository.findByStudentIdOrderByUpdatedAtDesc(student.getId()).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EnquiryResponseDTO> listForOwner(User owner, Long roomId, String statusStr, String search) {
        Hostel hostel = getHostelForOwner(owner);

        List<Enquiry> list;
        if (roomId != null && statusStr != null && !statusStr.isBlank() && !"ALL".equalsIgnoreCase(statusStr)) {
            EnquiryStatus st = parseStatus(statusStr);
            list = enquiryRepository.findByHostelIdAndRoomIdAndStatusOrderByUpdatedAtDesc(hostel.getId(), roomId, st);
        } else if (roomId != null) {
            list = enquiryRepository.findByHostelIdAndRoomIdOrderByUpdatedAtDesc(hostel.getId(), roomId);
        } else if (statusStr != null && !statusStr.isBlank() && !"ALL".equalsIgnoreCase(statusStr)) {
            EnquiryStatus st = parseStatus(statusStr);
            list = enquiryRepository.findByHostelIdAndStatusOrderByUpdatedAtDesc(hostel.getId(), st);
        } else {
            list = enquiryRepository.findByHostelIdOrderByUpdatedAtDesc(hostel.getId());
        }

        if (search != null && !search.isBlank()) {
            String q = search.trim().toLowerCase();
            list = list.stream().filter(e ->
                    e.getReferenceNumber().toLowerCase().contains(q)
                            || e.getStudent().getName().toLowerCase().contains(q)
                            || (e.getStudent().getEmail() != null && e.getStudent().getEmail().toLowerCase().contains(q))
                            || (e.getStudent().getPhone() != null && e.getStudent().getPhone().toLowerCase().contains(q))
                            || (e.getRoom() != null && e.getRoom().getRoomNumber().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }

        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EnquiryResponseDTO getEnquiryDetails(User user, Long id) {
        Enquiry enquiry = enquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + id));
        authorizeAccess(user, enquiry);
        return mapToDTO(enquiry);
    }

    @Transactional
    public EnquiryMessageDTO sendMessage(User user, Long enquiryId, SendMessageRequest request) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));
        authorizeAccess(user, enquiry);

        if (enquiry.getStatus() == EnquiryStatus.CLOSED || enquiry.getStatus() == EnquiryStatus.WITHDRAWN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot send messages in a closed or withdrawn enquiry.");
        }

        // If owner/warden replies to a NEW enquiry, transition status to UNDER_DISCUSSION
        boolean isOwnerParty = isAuthorizedOwnerParty(user, enquiry);
        if (isOwnerParty && enquiry.getStatus() == EnquiryStatus.NEW) {
            enquiry.setStatus(EnquiryStatus.UNDER_DISCUSSION);
        }
        enquiry.setUpdatedAt(LocalDateTime.now());
        enquiryRepository.save(enquiry);

        EnquiryMessage msg = new EnquiryMessage();
        msg.setEnquiry(enquiry);
        msg.setSender(user);
        msg.setSenderName(user.getName());
        msg.setSenderRole(user.getRole());
        msg.setMessageType(EnquiryMessageType.CHAT);
        msg.setContent(request.content().trim());
        msg.setIsRead(false);

        EnquiryMessage saved = messageRepository.save(msg);

        // Notify counterparty
        if (isOwnerParty) {
            notificationService.createNotification(
                    enquiry.getStudent(),
                    "New Message: Enquiry #" + enquiry.getReferenceNumber(),
                    user.getName() + " replied to your enquiry for Room " + enquiry.getRoom().getRoomNumber(),
                    "ENQUIRY_MESSAGE",
                    "/student/enquiries"
            );
        } else {
            List<User> owners = userRepository.findByHostelId(enquiry.getHostel().getId()).stream()
                    .filter(u -> Role.isOwner(u.getRole()))
                    .toList();
            for (User o : owners) {
                notificationService.createNotification(
                        o,
                        "New Message: Enquiry #" + enquiry.getReferenceNumber(),
                        enquiry.getStudent().getName() + " sent a message regarding Room " + enquiry.getRoom().getRoomNumber(),
                        "ENQUIRY_MESSAGE",
                        "/owner/enquiries"
                );
            }
        }

        return new EnquiryMessageDTO(
                saved.getId(),
                user.getId(),
                user.getName(),
                user.getRole(),
                saved.getMessageType(),
                saved.getContent(),
                saved.getIsRead(),
                saved.getCreatedAt()
        );
    }

    @Transactional
    public RentalProposalResponseDTO createProposal(User user, Long enquiryId, RentalProposalRequest request) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));

        if (!isAuthorizedOwnerParty(user, enquiry)) {
            throw new AccessDeniedException("Only the property owner or warden can propose rental terms.");
        }

        if (enquiry.getStatus() == EnquiryStatus.ADMISSION_CONFIRMED
                || enquiry.getStatus() == EnquiryStatus.CLOSED
                || enquiry.getStatus() == EnquiryStatus.WITHDRAWN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot propose terms on an enquiry that is already confirmed, closed, or withdrawn.");
        }

        // Check if there are active PENDING proposals, revise them
        List<RentalProposal> existing = proposalRepository.findByEnquiryIdOrderByVersionDesc(enquiryId);
        int nextVersion = existing.isEmpty() ? 1 : existing.get(0).getVersion() + 1;
        for (RentalProposal p : existing) {
            if (p.getStatus() == ProposalStatus.PENDING) {
                p.setStatus(ProposalStatus.REVISED);
                proposalRepository.save(p);
            }
        }

        RentalProposal proposal = new RentalProposal();
        proposal.setEnquiry(enquiry);
        proposal.setVersion(nextVersion);
        proposal.setProposedByUser(user);
        proposal.setMonthlyRent(request.monthlyRent());
        proposal.setSecurityDeposit(request.securityDeposit());
        proposal.setAdditionalRecurringCharges(request.additionalRecurringCharges() != null ? request.additionalRecurringCharges() : BigDecimal.ZERO);
        proposal.setOneTimeCharges(request.oneTimeCharges() != null ? request.oneTimeCharges() : BigDecimal.ZERO);
        proposal.setDiscountAmount(request.discountAmount() != null ? request.discountAmount() : BigDecimal.ZERO);
        proposal.setCurrency(request.currency() != null && !request.currency().isBlank() ? request.currency().trim().toUpperCase() : "INR");
        proposal.setProposedMoveInDate(request.proposedMoveInDate());
        proposal.setRequestedBeds(request.requestedBeds());
        proposal.setTermsAndConditions(request.termsAndConditions());
        proposal.setStatus(ProposalStatus.PENDING);

        RentalProposal savedProposal = proposalRepository.save(proposal);

        // Update enquiry with proposed terms
        enquiry.setProposedRentAmount(request.monthlyRent());
        enquiry.setProposedDepositAmount(request.securityDeposit());
        enquiry.setStatus(EnquiryStatus.AWAITING_STUDENT_ACCEPTANCE);
        enquiry.setUpdatedAt(LocalDateTime.now());
        enquiryRepository.save(enquiry);

        // Add system message
        EnquiryMessage sysMsg = new EnquiryMessage();
        sysMsg.setEnquiry(enquiry);
        sysMsg.setSender(user);
        sysMsg.setSenderName(user.getName());
        sysMsg.setSenderRole(user.getRole());
        sysMsg.setMessageType(EnquiryMessageType.PROPOSAL);
        sysMsg.setContent("Rental Proposal (v" + nextVersion + ") sent by " + user.getName()
                + ": Monthly Rent ₹" + request.monthlyRent() + ", Deposit ₹" + request.securityDeposit()
                + " for " + request.requestedBeds() + " bed(s), move-in " + request.proposedMoveInDate() + ".");
        messageRepository.save(sysMsg);

        // Notify student
        notificationService.createNotification(
                enquiry.getStudent(),
                "New Rental Terms Proposed: Room " + enquiry.getRoom().getRoomNumber(),
                "The owner proposed rental terms of ₹" + request.monthlyRent() + "/mo for Room "
                        + enquiry.getRoom().getRoomNumber() + ". Please review and accept or request changes.",
                "PROPOSAL_NEW",
                "/student/enquiries"
        );

        return mapProposalToDTO(savedProposal);
    }

    @Transactional
    public EnquiryResponseDTO respondToProposal(User student, Long enquiryId, Long proposalId, ProposalActionRequest request) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));

        if (!enquiry.getStudent().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only the enquiring student can respond to rental proposals.");
        }

        RentalProposal proposal = proposalRepository.findByIdAndEnquiryId(proposalId, enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Proposal not found with id: " + proposalId));

        if (proposal.getStatus() != ProposalStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This proposal is no longer pending (status: " + proposal.getStatus() + ").");
        }

        String action = request.action().trim().toUpperCase(Locale.ROOT);
        if ("ACCEPT".equals(action)) {
            if (request.passportPhotoUrl() == null || request.passportPhotoUrl().isBlank()
                    || request.aadharCardUrl() == null || request.aadharCardUrl().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "ID verification documents required: 1 passport size photo and 1 Aadhaar card must be submitted before accepting the admission proposal.");
            }

            proposal.setStatus(ProposalStatus.ACCEPTED);
            enquiry.setFinalAgreedRent(proposal.getMonthlyRent());
            enquiry.setFinalAgreedDeposit(proposal.getSecurityDeposit());
            enquiry.setPassportPhotoUrl(request.passportPhotoUrl().trim());
            enquiry.setAadharCardUrl(request.aadharCardUrl().trim());
            if (request.aadharNumber() != null && !request.aadharNumber().isBlank()) {
                enquiry.setAadharNumber(request.aadharNumber().trim());
            }
            enquiry.setDocumentsSubmittedAt(LocalDateTime.now());
            enquiry.setStatus(EnquiryStatus.AWAITING_OWNER_CONFIRMATION);

            EnquiryMessage sysMsg = new EnquiryMessage();
            sysMsg.setEnquiry(enquiry);
            sysMsg.setSender(student);
            sysMsg.setSenderName(student.getName());
            sysMsg.setSenderRole(student.getRole());
            sysMsg.setMessageType(EnquiryMessageType.SYSTEM);
            sysMsg.setContent("Student accepted Rental Proposal (v" + proposal.getVersion()
                    + ") and submitted ID Verification Documents (Passport Photo & Aadhaar Card). Agreed Rent ₹"
                    + proposal.getMonthlyRent() + "/mo, Deposit ₹" + proposal.getSecurityDeposit()
                    + ". Awaiting final owner admission confirmation.");
            messageRepository.save(sysMsg);

            // Notify owner
            List<User> owners = userRepository.findByHostelId(enquiry.getHostel().getId()).stream()
                    .filter(u -> Role.isOwner(u.getRole()))
                    .toList();
            for (User o : owners) {
                notificationService.createNotification(
                        o,
                        "Proposal Accepted: Enquiry #" + enquiry.getReferenceNumber(),
                        student.getName() + " accepted your rental proposal. Ready to confirm admission!",
                        "PROPOSAL_ACCEPTED",
                        "/owner/enquiries"
                );
            }
        } else {
            proposal.setStatus(ProposalStatus.REJECTED);
            proposal.setStudentNotes(request.notes());
            enquiry.setStatus(EnquiryStatus.UNDER_DISCUSSION);

            EnquiryMessage sysMsg = new EnquiryMessage();
            sysMsg.setEnquiry(enquiry);
            sysMsg.setSender(student);
            sysMsg.setSenderName(student.getName());
            sysMsg.setSenderRole(student.getRole());
            sysMsg.setMessageType(EnquiryMessageType.SYSTEM);
            sysMsg.setContent("Student declined Proposal (v" + proposal.getVersion() + ") and requested further discussion. Notes: "
                    + (request.notes() != null && !request.notes().isBlank() ? request.notes().trim() : "None"));
            messageRepository.save(sysMsg);

            // Notify owner
            List<User> owners = userRepository.findByHostelId(enquiry.getHostel().getId()).stream()
                    .filter(u -> Role.isOwner(u.getRole()))
                    .toList();
            for (User o : owners) {
                notificationService.createNotification(
                        o,
                        "Proposal Changes Requested: Enquiry #" + enquiry.getReferenceNumber(),
                        student.getName() + " requested changes to the proposal. Please check discussion.",
                        "PROPOSAL_DECLINED",
                        "/owner/enquiries"
                );
            }
        }

        proposalRepository.save(proposal);
        enquiry.setUpdatedAt(LocalDateTime.now());
        Enquiry saved = enquiryRepository.save(enquiry);

        return mapToDTO(saved);
    }

    /**
     * CRITICAL ATOMIC VACANCY DEDUCTION:
     * Atomically locks the room, validates capacity, creates confirmed RoomAllocation,
     * updates occupied beds, updates room status, marks enquiry ADMISSION_CONFIRMED,
     * and auto-closes advertisement if room reaches zero vacancies.
     */
    @Transactional
    public EnquiryResponseDTO confirmAdmission(User user, Long enquiryId, AdmissionConfirmationRequest request) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));

        if (!isAuthorizedOwnerParty(user, enquiry)) {
            throw new AccessDeniedException("Only the authorized property owner or warden can finalize admissions.");
        }

        // Idempotency check: if already confirmed, return current state without re-allocating!
        if (enquiry.getStatus() == EnquiryStatus.ADMISSION_CONFIRMED) {
            return mapToDTO(enquiry);
        }

        if (enquiry.getStatus() != EnquiryStatus.AWAITING_OWNER_CONFIRMATION) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Enquiry cannot be confirmed. It must be in 'AWAITING_OWNER_CONFIRMATION' status (current: "
                            + enquiry.getStatus() + "). The student must first accept a proposal.");
        }

        // CONCURRENCY-SAFE PESSIMISTIC LOCK ON ROOM
        Room room = roomRepository.findByIdForUpdate(enquiry.getRoom().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + enquiry.getRoom().getId()));

        if (room.getStatus() == RoomStatus.MAINTENANCE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot finalize admission: room is currently under maintenance.");
        }

        // Recalculate real-time available vacancies under lock
        int availableVacancies = room.getAvailableVacancies();
        if (availableVacancies < enquiry.getRequestedBeds()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Insufficient available capacity: only " + availableVacancies + " bed(s) remain, but enquiry requested "
                            + enquiry.getRequestedBeds() + " bed(s).");
        }

        // Check if student already has an active allocation in this room
        boolean alreadyAllocated = allocationRepository.existsByRoomIdAndUserIdAndStatus(
                room.getId(), enquiry.getStudent().getId(), AllocationStatus.ACTIVE);
        if (alreadyAllocated) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Student already has an active allocation in this room.");
        }

        // Find available bed numbers if bed-wise allocation
        AllocationType allocType = enquiry.getRequestedBeds() >= room.getCapacity() ? AllocationType.WHOLE_ROOM : AllocationType.BED;
        Integer assignedBed = null;
        if (allocType == AllocationType.BED) {
            List<RoomAllocation> activeAllocations = allocationRepository.findByRoomIdAndStatus(room.getId(), AllocationStatus.ACTIVE);
            Set<Integer> occupiedBedNumbers = activeAllocations.stream()
                    .map(RoomAllocation::getBedNumber)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toSet());
            for (int b = 1; b <= room.getCapacity(); b++) {
                if (!occupiedBedNumbers.contains(b)) {
                    assignedBed = b;
                    break;
                }
            }
        }

        // Create RoomAllocation
        RoomAllocation allocation = new RoomAllocation();
        allocation.setRoom(room);
        allocation.setAllocationType(allocType);
        allocation.setBedNumber(assignedBed);
        allocation.setOccupantName(enquiry.getStudent().getName());
        allocation.setOccupantEmail(enquiry.getStudent().getEmail());
        allocation.setOccupantPhone(enquiry.getStudent().getPhone());
        allocation.setUser(enquiry.getStudent());
        allocation.setCheckInDate(enquiry.getPreferredMoveInDate());
        allocation.setStatus(AllocationStatus.ACTIVE);
        allocation.setAgreedRentAmount(enquiry.getFinalAgreedRent() != null ? enquiry.getFinalAgreedRent() : room.getRentAmount());
        allocation.setAgreedDepositAmount(enquiry.getFinalAgreedDeposit() != null ? enquiry.getFinalAgreedDeposit() : room.getDepositAmount());
        allocation.setAgreedDepositBasis(room.getDepositBasis() != null ? room.getDepositBasis() : DepositBasis.PER_BED);
        allocation.setCurrency("INR");
        allocation.setDepositPaid(request != null && Boolean.TRUE.equals(request.depositPaid()));
        allocation.setPassportPhotoUrl(enquiry.getPassportPhotoUrl());
        allocation.setAadharCardUrl(enquiry.getAadharCardUrl());
        allocation.setAadharNumber(enquiry.getAadharNumber());
        allocation.setNotes("Admission confirmed via Enquiry #" + enquiry.getReferenceNumber()
                + (request != null && request.notes() != null && !request.notes().isBlank() ? " | " + request.notes().trim() : ""));

        RoomAllocation savedAllocation = allocationRepository.save(allocation);

        // Deduct vacancy on room
        int newOccupied = room.getOccupiedBeds() + enquiry.getRequestedBeds();
        room.setOccupiedBeds(newOccupied);

        int remainingVacant = room.getAvailableVacancies();
        if (remainingVacant == 0) {
            room.setStatus(RoomStatus.FULL);
            // Notify owner that room is fully occupied and advertisement has automatically closed from search
            notificationService.createNotification(
                    user,
                    "Room Fully Occupied: Room " + room.getRoomNumber(),
                    "Room " + room.getRoomNumber() + " has reached full capacity. The public advertisement has automatically closed.",
                    "ROOM_FULL",
                    "/owner/rooms"
            );
        } else {
            room.setStatus(RoomStatus.OCCUPIED);
        }

        roomRepository.save(room);

        // Update enquiry
        enquiry.setStatus(EnquiryStatus.ADMISSION_CONFIRMED);
        enquiry.setAllocation(savedAllocation);
        enquiry.setUpdatedAt(LocalDateTime.now());
        Enquiry savedEnquiry = enquiryRepository.save(enquiry);

        // Add system message
        EnquiryMessage sysMsg = new EnquiryMessage();
        sysMsg.setEnquiry(savedEnquiry);
        sysMsg.setSender(user);
        sysMsg.setSenderName(user.getName());
        sysMsg.setSenderRole(user.getRole());
        sysMsg.setMessageType(EnquiryMessageType.SYSTEM);
        sysMsg.setContent("Admission Confirmed by Owner! Allocation Reference #" + savedAllocation.getId()
                + " created. Agreed Monthly Rent: ₹" + enquiry.getFinalAgreedRent()
                + ", Agreed Deposit: ₹" + enquiry.getFinalAgreedDeposit() + ".");
        messageRepository.save(sysMsg);

        // Notify student of confirmed admission
        notificationService.createNotification(
                enquiry.getStudent(),
                "Admission Confirmed! Room " + room.getRoomNumber(),
                "Your admission for Room " + room.getRoomNumber() + " at " + enquiry.getHostel().getName()
                        + " has been finalized by the owner! Check your confirmed tenancy details.",
                "ADMISSION_CONFIRMED",
                "/student/enquiries"
        );

        return mapToDTO(savedEnquiry);
    }

    @Transactional
    public EnquiryResponseDTO withdrawEnquiry(User student, Long enquiryId, String reason) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));

        if (!enquiry.getStudent().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only the enquiring student can withdraw their enquiry.");
        }

        if (enquiry.getStatus() == EnquiryStatus.ADMISSION_CONFIRMED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot withdraw an enquiry after admission is confirmed.");
        }

        enquiry.setStatus(EnquiryStatus.WITHDRAWN);
        enquiry.setUpdatedAt(LocalDateTime.now());
        Enquiry saved = enquiryRepository.save(enquiry);

        EnquiryMessage sysMsg = new EnquiryMessage();
        sysMsg.setEnquiry(saved);
        sysMsg.setSender(student);
        sysMsg.setSenderName(student.getName());
        sysMsg.setSenderRole(student.getRole());
        sysMsg.setMessageType(EnquiryMessageType.SYSTEM);
        sysMsg.setContent("Enquiry withdrawn by student. Reason: " + (reason != null && !reason.isBlank() ? reason.trim() : "None provided."));
        messageRepository.save(sysMsg);

        return mapToDTO(saved);
    }

    @Transactional
    public EnquiryResponseDTO closeEnquiry(User user, Long enquiryId, String reason) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));
        authorizeAccess(user, enquiry);

        if (enquiry.getStatus() == EnquiryStatus.ADMISSION_CONFIRMED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot close an enquiry that has already been confirmed.");
        }

        enquiry.setStatus(EnquiryStatus.CLOSED);
        enquiry.setUpdatedAt(LocalDateTime.now());
        Enquiry saved = enquiryRepository.save(enquiry);

        EnquiryMessage sysMsg = new EnquiryMessage();
        sysMsg.setEnquiry(saved);
        sysMsg.setSender(user);
        sysMsg.setSenderName(user.getName());
        sysMsg.setSenderRole(user.getRole());
        sysMsg.setMessageType(EnquiryMessageType.SYSTEM);
        sysMsg.setContent("Enquiry closed by " + user.getName() + " (" + user.getRole() + "). Reason: "
                + (reason != null && !reason.isBlank() ? reason.trim() : "Closed without finalization."));
        messageRepository.save(sysMsg);

        return mapToDTO(saved);
    }

    @Transactional
    public EnquiryResponseDTO rejectEnquiry(User user, Long enquiryId, String reason) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + enquiryId));

        if (!isAuthorizedOwnerParty(user, enquiry)) {
            throw new AccessDeniedException("Only the property owner or warden can reject an enquiry.");
        }

        if (enquiry.getStatus() == EnquiryStatus.ADMISSION_CONFIRMED || enquiry.getStatus() == EnquiryStatus.FINALIZED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot reject an enquiry that has already been confirmed/finalized.");
        }
        if (enquiry.getStatus() == EnquiryStatus.CLOSED || enquiry.getStatus() == EnquiryStatus.WITHDRAWN || enquiry.getStatus() == EnquiryStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Enquiry is already inactive.");
        }

        enquiry.setStatus(EnquiryStatus.REJECTED);
        enquiry.setUpdatedAt(LocalDateTime.now());
        Enquiry saved = enquiryRepository.save(enquiry);

        EnquiryMessage sysMsg = new EnquiryMessage();
        sysMsg.setEnquiry(saved);
        sysMsg.setSender(user);
        sysMsg.setSenderName(user.getName());
        sysMsg.setSenderRole(user.getRole());
        sysMsg.setMessageType(EnquiryMessageType.SYSTEM);
        sysMsg.setContent("Enquiry declined by owner (" + user.getName() + "). Reason: "
                + (reason != null && !reason.isBlank() ? reason.trim() : "Accommodation not available or criteria not met."));
        messageRepository.save(sysMsg);

        // Notify student
        notificationService.createNotification(
                enquiry.getStudent(),
                "Enquiry Declined: Room " + enquiry.getRoom().getRoomNumber(),
                "The owner declined your enquiry for Room " + enquiry.getRoom().getRoomNumber()
                        + (reason != null && !reason.isBlank() ? ": " + reason.trim() : "."),
                "ENQUIRY_REJECTED",
                "/student/enquiries"
        );

        return mapToDTO(saved);
    }

    // Helper methods

    private boolean isAuthorizedOwnerParty(User user, Enquiry enquiry) {
        if ("SUPER_ADMIN".equalsIgnoreCase(user.getRole()) || "ADMIN".equalsIgnoreCase(user.getRole())) {
            return true;
        }
        return user.getHostel() != null && user.getHostel().getId().equals(enquiry.getHostel().getId())
                && (Role.isOwner(user.getRole()) || "WARDEN".equalsIgnoreCase(user.getRole()));
    }

    private void authorizeAccess(User user, Enquiry enquiry) {
        if ("SUPER_ADMIN".equalsIgnoreCase(user.getRole()) || "ADMIN".equalsIgnoreCase(user.getRole())) {
            return;
        }
        if (enquiry.getStudent().getId().equals(user.getId())) {
            return;
        }
        if (user.getHostel() != null && user.getHostel().getId().equals(enquiry.getHostel().getId())) {
            return;
        }
        throw new AccessDeniedException("You do not have permission to view or manage this enquiry.");
    }

    private Hostel getHostelForOwner(User owner) {
        if ("SUPER_ADMIN".equalsIgnoreCase(owner.getRole()) || "ADMIN".equalsIgnoreCase(owner.getRole())) {
            if (owner.getHostel() != null) return owner.getHostel();
            return roomRepository.findAll().stream().map(Room::getHostel).filter(Objects::nonNull).findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No hostel found."));
        }
        if (owner.getHostel() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Authenticated owner account is not assigned to an active hostel.");
        }
        return owner.getHostel();
    }

    private EnquiryStatus parseStatus(String statusStr) {
        String clean = statusStr.trim().toUpperCase(Locale.ROOT);
        if ("IN_DISCUSSION".equals(clean)) return EnquiryStatus.UNDER_DISCUSSION;
        if ("ACCEPTED".equals(clean)) return EnquiryStatus.AWAITING_OWNER_CONFIRMATION;
        if ("FINALIZED".equals(clean)) return EnquiryStatus.ADMISSION_CONFIRMED;
        try {
            return EnquiryStatus.valueOf(clean);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid enquiry status: " + statusStr);
        }
    }

    private EnquiryResponseDTO mapToDTO(Enquiry e) {
        EnquiryResponseDTO dto = new EnquiryResponseDTO();
        dto.setId(e.getId());
        dto.setReferenceNumber(e.getReferenceNumber());

        if (e.getStudent() != null) {
            dto.setStudentId(e.getStudent().getId());
            dto.setStudentName(e.getStudent().getName());
            dto.setStudentEmail(e.getStudent().getEmail());
            dto.setStudentPhone(e.getStudent().getPhone());
        }

        if (e.getHostel() != null) {
            dto.setHostelId(e.getHostel().getId());
            dto.setHostelName(e.getHostel().getName());
            dto.setHostelAddress(e.getHostel().getAddress());
        }

        if (e.getRoom() != null) {
            Room r = e.getRoom();
            dto.setRoomId(r.getId());
            dto.setRoomNumber(r.getRoomNumber());
            dto.setRoomFloor(r.getFloor());
            dto.setRoomCapacity(r.getCapacity());
            dto.setRoomOccupiedBeds(r.getOccupiedBeds());
            dto.setRoomAvailableVacancies(r.getAvailableVacancies());
            dto.setOccupancyType(r.getOccupancyType() != null ? r.getOccupancyType().getLabel() : "2P");
        }

        dto.setRequestedBeds(e.getRequestedBeds());
        dto.setPreferredMoveInDate(e.getPreferredMoveInDate());
        dto.setMessage(e.getMessage());
        dto.setStatus(e.getStatus());

        dto.setListedRentAmount(e.getListedRentAmount());
        dto.setListedDepositAmount(e.getListedDepositAmount());
        dto.setProposedRentAmount(e.getProposedRentAmount());
        dto.setProposedDepositAmount(e.getProposedDepositAmount());
        dto.setFinalAgreedRent(e.getFinalAgreedRent());
        dto.setFinalAgreedDeposit(e.getFinalAgreedDeposit());

        dto.setPassportPhotoUrl(e.getPassportPhotoUrl());
        dto.setAadharCardUrl(e.getAadharCardUrl());
        dto.setAadharNumber(e.getAadharNumber());
        dto.setDocumentsSubmittedAt(e.getDocumentsSubmittedAt());

        if (e.getAllocation() != null) {
            dto.setAllocationId(e.getAllocation().getId());
        }

        // Messages & last activity
        List<EnquiryMessage> msgs = messageRepository.findByEnquiryIdOrderByCreatedAtAsc(e.getId());
        dto.setMessages(msgs.stream().map(m -> new EnquiryMessageDTO(
                m.getId(),
                m.getSender() != null ? m.getSender().getId() : null,
                m.getSenderName(),
                m.getSenderRole(),
                m.getMessageType(),
                m.getContent(),
                m.getIsRead(),
                m.getCreatedAt()
        )).collect(Collectors.toList()));

        if (!msgs.isEmpty()) {
            EnquiryMessage last = msgs.get(msgs.size() - 1);
            dto.setLastMessagePreview(last.getContent());
            dto.setLastActivityAt(last.getCreatedAt());
        } else {
            dto.setLastActivityAt(e.getUpdatedAt());
        }

        // Proposals
        List<RentalProposal> props = proposalRepository.findByEnquiryIdOrderByVersionDesc(e.getId());
        dto.setProposals(props.stream().map(this::mapProposalToDTO).collect(Collectors.toList()));

        dto.setCreatedAt(e.getCreatedAt());
        dto.setUpdatedAt(e.getUpdatedAt());

        return dto;
    }

    private RentalProposalResponseDTO mapProposalToDTO(RentalProposal p) {
        return new RentalProposalResponseDTO(
                p.getId(),
                p.getEnquiry().getId(),
                p.getVersion(),
                p.getProposedByUser() != null ? p.getProposedByUser().getId() : null,
                p.getProposedByUser() != null ? p.getProposedByUser().getName() : "Owner",
                p.getMonthlyRent(),
                p.getSecurityDeposit(),
                p.getAdditionalRecurringCharges(),
                p.getOneTimeCharges(),
                p.getDiscountAmount(),
                p.getCurrency(),
                p.getProposedMoveInDate(),
                p.getRequestedBeds(),
                p.getTermsAndConditions(),
                p.getStatus(),
                p.getStudentNotes(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }
}
