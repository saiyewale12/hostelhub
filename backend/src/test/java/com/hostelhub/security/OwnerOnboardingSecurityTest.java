package com.hostelhub.security;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OwnerOnboardingSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private HostelRepository hostelRepository;

    @MockitoBean
    private OwnerApplicationRepository ownerApplicationRepository;

    @Autowired
    private JwtService jwtService;

    private User regularUser;
    private User pendingOwner;
    private User adminUser;
    private User approvedOwner;

    private String userToken;
    private String pendingOwnerToken;
    private String adminToken;
    private String ownerToken;

    @BeforeEach
    void setUp() {
        Hostel hostel = new Hostel("Sunrise", "sunrise@example.com", "9999999999", "Address");
        hostel.setId(10L);

        regularUser = new User("Regular User", "user@example.com", "$2a$10$hashed", "1234567890", "USER");
        regularUser.setId(1L);
        userToken = jwtService.generateToken(regularUser);

        pendingOwner = new User("Pending Owner", "pending@example.com", "$2a$10$hashed", "1234567891", "PENDING_OWNER");
        pendingOwner.setId(4L);
        pendingOwnerToken = jwtService.generateToken(pendingOwner);

        adminUser = new User("Admin", "admin@example.com", "$2a$10$hashed", "9876543210", "ADMIN");
        adminUser.setId(2L);
        adminToken = jwtService.generateToken(adminUser);

        approvedOwner = new User("Owner", "owner@example.com", "$2a$10$hashed", "5555555555", "ROOM_OWNER");
        approvedOwner.setId(3L);
        approvedOwner.setHostel(hostel);
        ownerToken = jwtService.generateToken(approvedOwner);
    }

    @Test
    void testRegularUserCannotManageRooms_Forbidden403() throws Exception {
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(regularUser));

        String roomJson = "{\"roomNumber\":\"101\",\"floor\":1,\"capacity\":2,\"occupiedBeds\":0,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(post("/api/rooms")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(roomJson))
                .andExpect(status().isForbidden());
    }

    @Test
    void testRegularUserCannotAccessAdminOwnerApplications_Forbidden403() throws Exception {
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(regularUser));

        mockMvc.perform(get("/api/superadmin/owner-applications")
                .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void testAdminCanAccessAdminOwnerApplications_Ok200() throws Exception {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(adminUser));

        mockMvc.perform(get("/api/superadmin/owner-applications")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void testRegularUserCanAccessOwnApplicationsEndpoint_Ok200() throws Exception {
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(regularUser));

        mockMvc.perform(get("/api/owner/applications")
                .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk());
    }

    @Test
    void testPendingOwnerCannotManageRooms_Forbidden403() throws Exception {
        when(userRepository.findByEmail("pending@example.com")).thenReturn(Optional.of(pendingOwner));

        String roomJson = "{\"roomNumber\":\"101\",\"floor\":1,\"capacity\":2,\"occupiedBeds\":0,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(post("/api/rooms")
                .header("Authorization", "Bearer " + pendingOwnerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(roomJson))
                .andExpect(status().isForbidden());
    }

    @Test
    void testPendingOwnerCanAccessOwnApplicationsEndpoint_Ok200() throws Exception {
        when(userRepository.findByEmail("pending@example.com")).thenReturn(Optional.of(pendingOwner));

        mockMvc.perform(get("/api/owner/applications")
                .header("Authorization", "Bearer " + pendingOwnerToken))
                .andExpect(status().isOk());
    }
}