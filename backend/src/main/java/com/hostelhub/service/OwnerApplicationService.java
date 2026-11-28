package com.hostelhub.service;

import com.hostelhub.dto.OwnerApplicationDecisionRequest;
import com.hostelhub.dto.OwnerApplicationReplyRequest;
import com.hostelhub.dto.OwnerApplicationRequest;
import com.hostelhub.dto.OwnerApplicationResponse;
import com.hostelhub.entity.*;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.OwnerApplicationPhotoRepository;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.UserRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class OwnerApplicationService {
    private static final Map<String, String> CHANGE_FIELD_LABELS = createChangeFieldLabels();

    private static Map<String, String> createChangeFieldLabels() {
        Map<String, String> map = new LinkedHashMap<>();
        map.put("personalName", "Contact Name");
        map.put("personalEmail", "Contact Email");
        map.put("personalPhone", "Mobile Number");
        map.put("legalName", "Legal Entity Name");
        map.put("panNumber", "PAN Number");
        map.put("businessRegistrationNumber", "Business Registration Number");
        map.put("gstNumber", "GSTIN");
        map.put("propertyName", "Property Name");
        map.put("addressLine", "Street Address");
        map.put("locality", "Locality / Area");
        map.put("city", "City");
        map.put("state", "State");
        map.put("pinCode", "PIN Code");
        map.put("legalDocuments", "Legal Verification Documents");
        map.put("roomPhotos", "Room Photos");
        return Map.copyOf(map);
    }
    private final OwnerApplicationRepository applications;
    private final OwnerApplicationPhotoRepository photos;
    private final UserRepository users;
    private final HostelRepository hostels;
    private final OwnerApplicationPhotoStorage storage;
    private final NotificationService notificationService;

    public OwnerApplicationService(OwnerApplicationRepository applications,
                                   OwnerApplicationPhotoRepository photos,
                                   UserRepository users,
                                   HostelRepository hostels,
                                   OwnerApplicationPhotoStorage storage,
                                   NotificationService notificationService) {
        this.applications = applications;
        this.photos = photos;
        this.users = users;
        this.hostels = hostels;
        this.storage = storage;
        this.notificationService = notificationService;
    }

    @Transactional
    public OwnerApplicationResponse createDraft() {
        User owner = currentUser();
        requireOwnerOrApplicantRole(owner);
        OwnerApplication app = new OwnerApplication();
        app.setOwner(owner);
        app.setPersonalName(nz(owner.getName()));
        app.setPersonalEmail(nz(owner.getEmail()));
        app.setPersonalPhone(nz(owner.getPhone()));
        app.setLegalName(""); app.setPanNumber(""); app.setBusinessRegistrationNumber(""); app.setGstNumber("");
        app.setPropertyName(""); app.setAddressLine(""); app.setLocality(""); app.setCity(""); app.setState(""); app.setPinCode("");
        app.addReview(new OwnerApplicationReview(owner, "DRAFT_CREATED", "Owner started a property onboarding application."));
        return toResponse(applications.save(app));
    }

    @Transactional(readOnly = true)
    public List<OwnerApplicationResponse> listMine() {
        User owner = currentUser();
        requireOwnerOrApplicantRole(owner);
        return applications.findByOwnerIdOrderByUpdatedAtDesc(owner.getId()).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OwnerApplicationResponse getMine(Long id) {
        return toResponse(requireOwnerApplication(id));
    }

    @Transactional
    public OwnerApplicationResponse updateDraft(Long id, OwnerApplicationRequest request) {
        OwnerApplication app = requireOwnerApplication(id);
        if (app.getStatus() != OwnerApplicationStatus.DRAFT && app.getStatus() != OwnerApplicationStatus.CHANGES_REQUESTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This application is not editable in its current status.");
        }
        Set<String> allowedFields = app.getStatus() == OwnerApplicationStatus.CHANGES_REQUESTED
                ? parseRequestedFields(app.getRequestedFields()).stream().collect(Collectors.toSet())
                : Set.of();
        boolean restrictToRequested = !allowedFields.isEmpty();

        if (!restrictToRequested || allowedFields.contains("personalName")) app.setPersonalName(nz(request.personalName()));
        if (!restrictToRequested || allowedFields.contains("personalEmail")) app.setPersonalEmail(nz(request.personalEmail()));
        if (!restrictToRequested || allowedFields.contains("personalPhone")) app.setPersonalPhone(nz(request.personalPhone()));
        if (!restrictToRequested || allowedFields.contains("legalName")) app.setLegalName(nz(request.legalName()));
        if (!restrictToRequested || allowedFields.contains("panNumber")) app.setPanNumber(nz(request.panNumber()).toUpperCase(Locale.ROOT));
        if (!restrictToRequested || allowedFields.contains("businessRegistrationNumber")) app.setBusinessRegistrationNumber(nz(request.businessRegistrationNumber()));
        if (!restrictToRequested || allowedFields.contains("gstNumber")) app.setGstNumber(nz(request.gstNumber()).toUpperCase(Locale.ROOT));
        if (!restrictToRequested || allowedFields.contains("propertyName")) app.setPropertyName(nz(request.propertyName()));
        if (!restrictToRequested || allowedFields.contains("addressLine")) app.setAddressLine(nz(request.addressLine()));
        if (!restrictToRequested || allowedFields.contains("locality")) app.setLocality(nz(request.locality()));
        if (!restrictToRequested || allowedFields.contains("city")) app.setCity(nz(request.city()));
        if (!restrictToRequested || allowedFields.contains("state")) app.setState(nz(request.state()));
        if (!restrictToRequested || allowedFields.contains("pinCode")) app.setPinCode(nz(request.pinCode()));
        return toResponse(applications.save(app));
    }

    @Transactional
    public OwnerApplicationResponse uploadPhoto(Long id, MultipartFile file) {
        return uploadPhoto(id, file, "ROOM_PHOTO");
    }

    @Transactional
    public OwnerApplicationResponse uploadPhoto(Long id, MultipartFile file, String documentType) {
        OwnerApplication app = requireOwnerApplication(id);
        requirePhotosEditable(app);
        String normalizedType = "LEGAL_DOCUMENT".equalsIgnoreCase(documentType) ? "LEGAL_DOCUMENT" : "ROOM_PHOTO";
        long countForType = app.getPhotos().stream()
                .filter(p -> normalizedType.equalsIgnoreCase(p.getDocumentType()))
                .count();
        if (countForType >= 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "LEGAL_DOCUMENT".equals(normalizedType)
                            ? "A maximum of 10 legal documents is supported."
                            : "A maximum of 10 room photos is supported.");
        }
        var stored = storage.store(file, "LEGAL_DOCUMENT".equals(normalizedType));
        OwnerApplicationPhoto photo = new OwnerApplicationPhoto();
        photo.setOriginalName(stored.originalName());
        photo.setContentType(stored.contentType());
        photo.setDocumentType(normalizedType);
        photo.setSizeBytes(stored.sizeBytes());
        photo.setStorageName(stored.storageName());
        app.addPhoto(photo);
        return toResponse(applications.save(app));
    }

    @Transactional
    public void deletePhoto(Long id, Long photoId) {
        OwnerApplication app = requireOwnerApplication(id);
        requirePhotosEditable(app);
        OwnerApplicationPhoto photo = photos.findByIdAndApplicationId(photoId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found on this application."));
        storage.delete(photo.getStorageName());
        app.removePhoto(photo);
        applications.save(app);
    }

    @Transactional
    public OwnerApplicationResponse submit(Long id) {
        OwnerApplication app = requireOwnerApplication(id);
        requireEditable(app);
        validateComplete(app);
        app.setStatus(OwnerApplicationStatus.SUBMITTED);
        app.setSubmittedAt(LocalDateTime.now());
        app.addReview(new OwnerApplicationReview(app.getOwner(), "SUBMITTED", "Application submitted for super-admin verification."));
        OwnerApplication saved = applications.save(app);
        List<User> admins = users.findByRoleIn(List.of("SUPER_ADMIN", "ADMIN"));
        for (User admin : admins) {
            notificationService.createNotification(
                    admin,
                    "New Owner Verification: " + saved.getPropertyName(),
                    saved.getPersonalName() + " submitted an owner onboarding request for " + saved.getCity() + ".",
                    "OWNER_APPLICATION",
                    "/superadmin/owner-applications"
            );
        }
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public StoredImage getPhoto(Long applicationId, Long photoId) {
        OwnerApplication app = applications.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        authorizeOwnerOrAdmin(app);
        OwnerApplicationPhoto photo = photos.findByIdAndApplicationId(photoId, applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found."));
        try {
            Path path = storage.resolve(photo.getStorageName());
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Photo file cannot be read.");
            }
            return new StoredImage(resource, photo.getContentType(), photo.getOriginalName());
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Cannot read photo file.", ex);
        }
    }

    @Transactional(readOnly = true)
    public List<OwnerApplicationResponse> listForSuperAdmin(String status) {
        requireAdminRole(currentUser());
        List<OwnerApplication> found;
        if (status == null || status.isBlank() || "ALL".equalsIgnoreCase(status)) {
            found = applications.findAllByOrderByUpdatedAtDesc();
        } else {
            try {
                String normalized = status.trim().toUpperCase(Locale.ROOT);
                if ("PENDING".equals(normalized)) {
                    found = applications.findByStatusInOrderByUpdatedAtDesc(List.of(OwnerApplicationStatus.SUBMITTED, OwnerApplicationStatus.PENDING, OwnerApplicationStatus.OWNER_REPLIED));
                } else {
                    found = applications.findByStatusInOrderByUpdatedAtDesc(List.of(OwnerApplicationStatus.valueOf(normalized)));
                }
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown application status.");
            }
        }
        return found.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OwnerApplicationResponse getForSuperAdmin(Long id) {
        requireAdminRole(currentUser());
        return toResponse(applications.findById(id).orElseThrow(() -> new ResourceNotFoundException("Application not found.")));
    }

    @Transactional
    public OwnerApplicationResponse decide(Long id, OwnerApplicationDecisionRequest request) {
        User reviewer = currentUser();
        requireAdminRole(reviewer);
        OwnerApplication app = applications.findById(id).orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        String decision = request.decision().trim().toUpperCase(Locale.ROOT);
        boolean isSuspendOrChangesOnApproved = app.getStatus() == OwnerApplicationStatus.APPROVED
                && ("SUSPEND".equals(decision) || "REQUEST_CHANGES".equals(decision));
        if (!isSuspendOrChangesOnApproved
                && app.getStatus() != OwnerApplicationStatus.SUBMITTED
                && app.getStatus() != OwnerApplicationStatus.PENDING
                && app.getStatus() != OwnerApplicationStatus.OWNER_REPLIED
                && app.getStatus() != OwnerApplicationStatus.DRAFT
                && app.getStatus() != OwnerApplicationStatus.CHANGES_REQUESTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This application cannot be reviewed in its current status (" + app.getStatus() + ").");
        }
        String historyMessage = request.message().trim();
        switch (decision) {
            case "APPROVE" -> {
                validateComplete(app);
                activateProperty(app);
                app.setStatus(OwnerApplicationStatus.APPROVED);
                app.setRequestedFields(null);
                User applicant = app.getOwner();
                if (Role.isRegularUser(applicant.getRole()) || Role.isPendingOwner(applicant.getRole()) || "OWNER".equalsIgnoreCase(applicant.getRole())) {
                    applicant.setRole("ROOM_OWNER");
                    users.save(applicant);
                }
                notificationService.createNotification(
                        applicant,
                        "Property Approved: " + app.getPropertyName(),
                        "Your owner onboarding request was approved! Sign in again to access your full Owner Workspace.",
                        "OWNER_APPROVED",
                        "/owner"
                );
            }
            case "REQUEST_CHANGES" -> {
                List<String> validFields = request.requestedFields() == null
                        ? List.of()
                        : request.requestedFields().stream()
                            .filter(f -> f != null && CHANGE_FIELD_LABELS.containsKey(f.trim()))
                            .map(String::trim)
                            .distinct()
                            .toList();
                app.setStatus(OwnerApplicationStatus.CHANGES_REQUESTED);
                app.setRequestedFields(validFields.isEmpty() ? null : String.join(",", validFields));

                String requestedSummary = validFields.stream()
                        .map(CHANGE_FIELD_LABELS::get)
                        .collect(Collectors.joining(", "));
                String notificationBody = validFields.isEmpty()
                        ? request.message().trim()
                        : "Requested updates for: " + requestedSummary + ". Note: " + request.message().trim();
                if (!validFields.isEmpty()) {
                    historyMessage = "[Requested: " + requestedSummary + "] " + request.message().trim();
                }

                notificationService.createNotification(
                        app.getOwner(),
                        "Changes Requested: " + app.getPropertyName(),
                        notificationBody,
                        "OWNER_CHANGES_REQUESTED",
                        "/owner"
                );
            }
            case "REJECT" -> {
                app.setStatus(OwnerApplicationStatus.REJECTED);
                app.setRequestedFields(null);
                notificationService.createNotification(
                        app.getOwner(),
                        "Application Update: " + app.getPropertyName(),
                        request.message().trim(),
                        "OWNER_REJECTED",
                        "/owner"
                );
            }
            case "SUSPEND" -> app.setStatus(OwnerApplicationStatus.SUSPENDED);
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Decision must be APPROVE, REQUEST_CHANGES, REJECT, or SUSPEND.");
        }
        app.setDecidedAt(LocalDateTime.now());
        app.addReview(new OwnerApplicationReview(reviewer, decision, historyMessage));
        return toResponse(applications.save(app));
    }

    private void activateProperty(OwnerApplication app) {
        User owner = app.getOwner();
        String address = List.of(app.getAddressLine(), app.getLocality(), app.getCity(), app.getState(), app.getPinCode())
                .stream().filter(value -> value != null && !value.isBlank()).reduce((left, right) -> left + ", " + right).orElse("");
        Hostel hostel = owner.getHostel();

        if (hostel == null) {
            if (hostels.existsByEmail(app.getPersonalEmail())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "A hostel already uses this contact email. Update the application contact email before approving.");
            }
            hostel = new Hostel(app.getPropertyName(), app.getPersonalEmail(), app.getPersonalPhone(), address);
            hostel = hostels.save(hostel);
            owner.setHostel(hostel);
            users.save(owner);
        } else {
            var emailOwner = hostels.findByEmail(app.getPersonalEmail());
            if (emailOwner.isPresent() && !emailOwner.get().getId().equals(hostel.getId())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "A different hostel already uses this contact email. Update the application contact email before approving.");
            }
            hostel.setName(app.getPropertyName());
            hostel.setEmail(app.getPersonalEmail());
            hostel.setPhone(app.getPersonalPhone());
            hostel.setAddress(address);
            hostels.save(hostel);
        }
    }

    @Transactional
    public OwnerApplicationResponse ownerReply(Long id, OwnerApplicationReplyRequest request) {
        OwnerApplication app = requireOwnerApplication(id);
        if (app.getStatus() != OwnerApplicationStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A reply can be added only after a rejection decision.");
        }
        app.setStatus(OwnerApplicationStatus.OWNER_REPLIED);
        app.addReview(new OwnerApplicationReview(app.getOwner(), "OWNER_REPLY", request.message().trim()));
        return toResponse(applications.save(app));
    }

    private void validateComplete(OwnerApplication app) {
        if (List.of(app.getPersonalName(), app.getPersonalEmail(), app.getPersonalPhone(), app.getLegalName(), app.getPanNumber(), app.getPropertyName(), app.getAddressLine(), app.getCity(), app.getState(), app.getPinCode()).stream().anyMatch(String::isBlank)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Complete all personal, legal, and property address fields before submitting.");
        }
        if (!app.getPersonalEmail().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid contact email.");
        if (!app.getPanNumber().matches("^[A-Z]{5}[0-9]{4}[A-Z]$")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid PAN number.");
        if (!app.getPinCode().matches("^[1-9][0-9]{5}$")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid 6-digit PIN code.");
    }

    private void requireEditable(OwnerApplication app) {
        if (app.getStatus() != OwnerApplicationStatus.DRAFT && app.getStatus() != OwnerApplicationStatus.CHANGES_REQUESTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This application cannot be edited in its current status.");
        }
    }

    private void requirePhotosEditable(OwnerApplication app) {
        if (app.getStatus() != OwnerApplicationStatus.DRAFT
                && app.getStatus() != OwnerApplicationStatus.CHANGES_REQUESTED
                && app.getStatus() != OwnerApplicationStatus.SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Photos cannot be modified in this application status.");
        }
    }

    private OwnerApplication requireOwnerApplication(Long id) {
        User user = currentUser();
        requireOwnerOrApplicantRole(user);
        return applications.findByIdAndOwnerId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
    }

    private void authorizeOwnerOrAdmin(OwnerApplication app) {
        User actor = currentUser();
        if (!Role.isAdmin(actor.getRole()) && !actor.getId().equals(app.getOwner().getId())) {
            throw new AccessDeniedException("You cannot view this application's documents.");
        }
    }

    private User currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getName() == null) throw new AccessDeniedException("Authentication is required.");
        return users.findByEmail(authentication.getName()).orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
    }

    private void requireAdminRole(User user) {
        if (!Role.isAdmin(user.getRole())) throw new AccessDeniedException("This action is available only to administrators.");
    }

    private void requireOwnerOrApplicantRole(User user) {
        if (!Role.isOwner(user.getRole()) && !Role.isPendingOwner(user.getRole()) && !Role.isRegularUser(user.getRole())) {
            throw new AccessDeniedException("This action is not available to your role.");
        }
    }

    private OwnerApplicationResponse toResponse(OwnerApplication app) {
        List<OwnerApplicationResponse.Photo> photoDtos = app.getPhotos().stream()
                .map(photo -> new OwnerApplicationResponse.Photo(
                        photo.getId(),
                        photo.getOriginalName(),
                        photo.getContentType(),
                        photo.getSizeBytes(),
                        photo.getUploadedAt(),
                        photo.getDocumentType() != null ? photo.getDocumentType() : "ROOM_PHOTO"
                ))
                .toList();
        List<OwnerApplicationResponse.HistoryEntry> history = app.getHistory().stream()
                .map(entry -> new OwnerApplicationResponse.HistoryEntry(entry.getId(), entry.getActor().getName(), entry.getActor().getRole(), entry.getAction(), entry.getMessage(), entry.getCreatedAt()))
                .toList();
        return new OwnerApplicationResponse(
                app.getId(),
                app.getStatus(),
                app.getOwner().getEmail(),
                app.getPersonalName(),
                app.getPersonalEmail(),
                app.getPersonalPhone(),
                app.getLegalName(),
                app.getPanNumber(),
                app.getBusinessRegistrationNumber(),
                app.getGstNumber(),
                app.getPropertyName(),
                app.getAddressLine(),
                app.getLocality(),
                app.getCity(),
                app.getState(),
                app.getPinCode(),
                app.getCreatedAt(),
                app.getUpdatedAt(),
                app.getSubmittedAt(),
                app.getDecidedAt(),
                parseRequestedFields(app.getRequestedFields()),
                photoDtos,
                history
        );
    }

    private List<String> parseRequestedFields(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty() && CHANGE_FIELD_LABELS.containsKey(s))
                .distinct()
                .toList();
    }

    private String nz(String value) { return value == null ? "" : value.trim(); }

    public record StoredImage(Resource resource, String contentType, String originalName) { }
}
