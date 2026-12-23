package com.hostelhub.service;

import com.hostelhub.dto.OwnerApplicationDecisionRequest;
import com.hostelhub.dto.OwnerApplicationRequest;
import com.hostelhub.dto.OwnerApplicationResponse;
import com.hostelhub.entity.OwnerApplication;
import com.hostelhub.entity.OwnerApplicationStatus;
import com.hostelhub.entity.User;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.OwnerApplicationPhotoRepository;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OwnerApplicationServiceTest {

    @Mock
    private OwnerApplicationRepository applications;
    @Mock
    private OwnerApplicationPhotoRepository photos;
    @Mock
    private UserRepository users;
    @Mock
    private HostelRepository hostels;
    @Mock
    private OwnerApplicationPhotoStorage storage;
    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private OwnerApplicationService service;

    private User admin;
    private User applicant;
    private OwnerApplication application;

    @BeforeEach
    void setUp() {
        admin = new User("Super Admin", "admin@hostelhub.com", "hash", "9999999999", "SUPER_ADMIN");
        admin.setId(1L);

        applicant = new User("Owner Applicant", "owner@example.com", "hash", "9876543210", "PENDING_OWNER");
        applicant.setId(2L);

        application = new OwnerApplication();
        application.setOwner(applicant);
        application.setStatus(OwnerApplicationStatus.SUBMITTED);
        application.setPersonalName("Owner Applicant");
        application.setPersonalEmail("owner@example.com");
        application.setPersonalPhone("9876543210");
        application.setLegalName("Sunrise Hospitality");
        application.setPanNumber("ABCDE1234F");
        application.setPropertyName("Sunrise Hostel");
        application.setAddressLine("MG Road");
        application.setCity("Pune");
        application.setState("Maharashtra");
        application.setPinCode("411001");
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void testDecideRequestChanges_NotifiesOnlySelectedFieldsAndPreservesOthersOnUpdate() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(admin.getEmail(), "pw", Collections.emptyList())
        );
        when(users.findByEmail(admin.getEmail())).thenReturn(Optional.of(admin));
        when(applications.findById(10L)).thenReturn(Optional.of(application));
        when(applications.save(any(OwnerApplication.class))).thenAnswer(i -> i.getArgument(0));

        OwnerApplicationDecisionRequest req = new OwnerApplicationDecisionRequest(
                "REQUEST_CHANGES",
                "PAN scan is blurry.",
                List.of("panNumber", "legalDocuments")
        );

        OwnerApplicationResponse res = service.decide(10L, req);

        assertEquals(OwnerApplicationStatus.CHANGES_REQUESTED, res.status());
        assertEquals(List.of("panNumber", "legalDocuments"), res.requestedFields());
        verify(notificationService).createNotification(
                eq(applicant),
                contains("Changes Requested"),
                argThat(msg -> msg.contains("PAN Number") && msg.contains("Legal Verification Documents") && msg.contains("PAN scan is blurry.")),
                eq("OWNER_CHANGES_REQUESTED"),
                eq("/owner")
        );

        // Now simulate applicant updating — non-requested propertyName must remain unchanged
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(applicant.getEmail(), "pw", Collections.emptyList())
        );
        when(users.findByEmail(applicant.getEmail())).thenReturn(Optional.of(applicant));
        when(applications.findByIdAndOwnerId(10L, applicant.getId())).thenReturn(Optional.of(application));

        OwnerApplicationRequest updateReq = new OwnerApplicationRequest(
                "Tampered Name", "owner@example.com", "9876543210",
                "Sunrise Hospitality", "ZZZZZ9999Z", "", "",
                "Tampered Property", "MG Road", "", "Pune", "Maharashtra", "411001"
        );
        OwnerApplicationResponse updated = service.updateDraft(10L, updateReq);

        assertEquals("ZZZZZ9999Z", updated.panNumber());
        assertEquals("Sunrise Hostel", updated.propertyName());
        assertEquals("Owner Applicant", updated.personalName());
    }

    @Test
    void testApprovedApplicationOnlyAllowsSuspend() {
        application.setStatus(OwnerApplicationStatus.APPROVED);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(admin.getEmail(), "pw", Collections.emptyList())
        );
        when(users.findByEmail(admin.getEmail())).thenReturn(Optional.of(admin));
        when(applications.findById(10L)).thenReturn(Optional.of(application));

        for (String disallowed : List.of("APPROVE", "REQUEST_CHANGES", "REJECT")) {
            ResponseStatusException ex = assertThrows(
                    ResponseStatusException.class,
                    () -> service.decide(10L, new OwnerApplicationDecisionRequest(disallowed, "Note", null))
            );
            assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        }

        when(applications.save(any(OwnerApplication.class))).thenAnswer(i -> i.getArgument(0));
        OwnerApplicationResponse suspended = service.decide(
                10L,
                new OwnerApplicationDecisionRequest("SUSPEND", "Policy violation.", null)
        );
        assertEquals(OwnerApplicationStatus.SUSPENDED, suspended.status());
    }
}

