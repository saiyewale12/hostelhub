package com.hostelhub.controller;

import com.hostelhub.dto.*;
import com.hostelhub.entity.User;
import com.hostelhub.repository.UserRepository;
import com.hostelhub.service.EnquiryService;
import com.hostelhub.service.DocumentStorage;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enquiries")
@Tag(name = "Enquiries and Admissions", description = "Student room enquiries, rent negotiation, proposals, and admission confirmation")
@SecurityRequirement(name = "bearerAuth")
public class EnquiryController {

    private final EnquiryService enquiryService;
    private final UserRepository userRepository;
    private final DocumentStorage documentStorage;

    public EnquiryController(EnquiryService enquiryService, UserRepository userRepository, DocumentStorage documentStorage) {
        this.enquiryService = enquiryService;
        this.userRepository = userRepository;
        this.documentStorage = documentStorage;
    }

    @PostMapping(value = "/upload-document", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload student verification document (Passport photo or Aadhaar card)")
    public ResponseEntity<Map<String, Object>> uploadVerificationDocument(@RequestParam("file") MultipartFile file) {
        getAuthenticatedUserOrThrow();
        DocumentStorage.StoredDocument stored = documentStorage.store(file);
        String url = "/api/discovery/documents/" + stored.storageName();
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "documentUrl", url,
                "originalName", stored.originalName(),
                "contentType", stored.contentType(),
                "sizeBytes", stored.sizeBytes()
        ));
    }

    private User getAuthenticatedUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));
    }

    @PostMapping
    @Operation(summary = "Submit a new student room enquiry")
    public ResponseEntity<EnquiryResponseDTO> createEnquiry(@Valid @RequestBody EnquiryCreateRequest request) {
        User student = getAuthenticatedUserOrThrow();
        EnquiryResponseDTO created = enquiryService.createEnquiry(student, request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/my")
    @Operation(summary = "List all enquiries submitted by the authenticated student")
    public ResponseEntity<List<EnquiryResponseDTO>> getMyEnquiries() {
        User student = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(enquiryService.listForStudent(student));
    }

    @GetMapping("/owner")
    @Operation(summary = "List all enquiries for the authenticated owner's properties with filters")
    public ResponseEntity<List<EnquiryResponseDTO>> getOwnerEnquiries(
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        User owner = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(enquiryService.listForOwner(owner, roomId, status, search));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed enquiry history, proposals, and discussion messages")
    public ResponseEntity<EnquiryResponseDTO> getEnquiry(@PathVariable Long id) {
        User user = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(enquiryService.getEnquiryDetails(user, id));
    }

    @PostMapping("/{id}/messages")
    @Operation(summary = "Send a message in the enquiry discussion")
    public ResponseEntity<EnquiryMessageDTO> sendMessage(
            @PathVariable Long id,
            @Valid @RequestBody SendMessageRequest request) {
        User user = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(enquiryService.sendMessage(user, id, request));
    }

    @PostMapping("/{id}/proposals")
    @Operation(summary = "Owner submits a structured rental terms proposal")
    public ResponseEntity<RentalProposalResponseDTO> createProposal(
            @PathVariable Long id,
            @Valid @RequestBody RentalProposalRequest request) {
        User user = getAuthenticatedUserOrThrow();
        RentalProposalResponseDTO proposal = enquiryService.createProposal(user, id, request);
        return new ResponseEntity<>(proposal, HttpStatus.CREATED);
    }

    @PostMapping("/{id}/proposals/{proposalId}/respond")
    @Operation(summary = "Student accepts, rejects, or requests changes on a rental proposal")
    public ResponseEntity<EnquiryResponseDTO> respondToProposal(
            @PathVariable Long id,
            @PathVariable Long proposalId,
            @Valid @RequestBody ProposalActionRequest request) {
        User user = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(enquiryService.respondToProposal(user, id, proposalId, request));
    }

    @PostMapping("/{id}/confirm-admission")
    @Operation(summary = "Owner confirms final admission, atomically deducting vacancy and creating confirmed allocation")
    public ResponseEntity<EnquiryResponseDTO> confirmAdmission(
            @PathVariable Long id,
            @RequestBody(required = false) AdmissionConfirmationRequest request) {
        User user = getAuthenticatedUserOrThrow();
        return ResponseEntity.ok(enquiryService.confirmAdmission(user, id, request));
    }

    @PostMapping("/{id}/withdraw")
    @Operation(summary = "Student withdraws an active enquiry")
    public ResponseEntity<EnquiryResponseDTO> withdrawEnquiry(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        User user = getAuthenticatedUserOrThrow();
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(enquiryService.withdrawEnquiry(user, id, reason));
    }

    @PostMapping("/{id}/reject")
    @Operation(summary = "Owner rejects an active enquiry")
    public ResponseEntity<EnquiryResponseDTO> rejectEnquiry(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        User user = getAuthenticatedUserOrThrow();
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(enquiryService.rejectEnquiry(user, id, reason));
    }

    @PostMapping("/{id}/close")
    @Operation(summary = "Owner or student closes an enquiry without finalization")
    public ResponseEntity<EnquiryResponseDTO> closeEnquiry(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        User user = getAuthenticatedUserOrThrow();
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(enquiryService.closeEnquiry(user, id, reason));
    }
}
