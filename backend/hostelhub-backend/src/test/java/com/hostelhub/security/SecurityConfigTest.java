package com.hostelhub.security;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.repository.HostelRepository;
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
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private HostelRepository hostelRepository;

    @Autowired
    private JwtService jwtService;

    private User adminUser;
    private User ownerUser;
    private User wardenUser;
    private User studentUser;
    private Hostel testHostel;

    private String adminToken;
    private String ownerToken;
    private String wardenToken;
    private String studentToken;

    @BeforeEach
    void setUp() {
        testHostel = new Hostel("Sunrise Hostel", "info@sunrise.com", "9876543210", "123 Main St");
        testHostel.setId(1L);

        adminUser = new User("Super Admin", "admin@example.com", "$2a$10$hashedpassword", "1111111111", "SUPER_ADMIN");
        adminUser.setId(1L);
        adminUser.setHostel(testHostel);
        adminToken = jwtService.generateToken(adminUser);

        ownerUser = new User("Owner", "owner@example.com", "$2a$10$hashedpassword", "2222222222", "OWNER");
        ownerUser.setId(2L);
        ownerUser.setHostel(testHostel);
        ownerToken = jwtService.generateToken(ownerUser);

        wardenUser = new User("Warden", "warden@example.com", "$2a$10$hashedpassword", "3333333333", "WARDEN");
        wardenUser.setId(3L);
        wardenUser.setHostel(testHostel);
        wardenToken = jwtService.generateToken(wardenUser);

        studentUser = new User("Student", "student@example.com", "$2a$10$hashedpassword", "4444444444", "STUDENT");
        studentUser.setId(4L);
        studentUser.setHostel(testHostel);
        studentToken = jwtService.generateToken(studentUser);
    }

    @Test
    void testPublicHealthEndpointWithoutToken_Allowed200() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk());
    }

    @Test
    void testRegistrationWithoutToken_Allowed() throws Exception {
        when(userRepository.existsByEmail(any())).thenReturn(false);
        when(hostelRepository.findById(1L)).thenReturn(Optional.of(testHostel));
        when(userRepository.save(any())).thenReturn(studentUser);

        String userJson = "{\"name\":\"Student\",\"email\":\"student@example.com\",\"password\":\"password123\",\"phone\":\"4444444444\",\"role\":\"STUDENT\",\"hostelId\":1}";

        mockMvc.perform(post("/api/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(userJson))
                .andExpect(status().isCreated());
    }

    @Test
    void testRegistrationWithNonExistingHostel_Returns404() throws Exception {
        when(userRepository.existsByEmail(any())).thenReturn(false);
        when(hostelRepository.findById(999L)).thenReturn(Optional.empty());

        String userJson = "{\"name\":\"Student\",\"email\":\"student2@example.com\",\"password\":\"password123\",\"phone\":\"4444444444\",\"role\":\"STUDENT\",\"hostelId\":999}";

        mockMvc.perform(post("/api/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(userJson))
                .andExpect(status().isNotFound());
    }

    @Test
    void testLoginWithoutToken_Allowed() throws Exception {
        when(userRepository.findByEmail("student@example.com")).thenReturn(Optional.of(studentUser));

        String loginJson = "{\"email\":\"student@example.com\",\"password\":\"password123\"}";

        mockMvc.perform(post("/api/users/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginJson))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testUnauthenticatedRequest_Returns401() throws Exception {
        mockMvc.perform(delete("/api/users/1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testAdminCanAccessAdminProtectedOperation_204() throws Exception {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(adminUser));
        when(userRepository.findById(1L)).thenReturn(Optional.of(studentUser));
        doNothing().when(userRepository).delete(any());

        mockMvc.perform(delete("/api/users/1")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
    }

    @Test
    void testStudentCannotAccessAdminProtectedOperation_Returns403() throws Exception {
        when(userRepository.findByEmail("student@example.com")).thenReturn(Optional.of(studentUser));

        mockMvc.perform(delete("/api/users/1")
                .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void testWardenCannotAccessAdminProtectedOperation_Returns403() throws Exception {
        when(userRepository.findByEmail("warden@example.com")).thenReturn(Optional.of(wardenUser));

        mockMvc.perform(delete("/api/users/1")
                .header("Authorization", "Bearer " + wardenToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void testOwnerCannotAccessAdminOnlyOperation_Returns403() throws Exception {
        when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(ownerUser));

        mockMvc.perform(delete("/api/users/1")
                .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isForbidden());
    }
    @Test
    void testOwnerCannotListAllUsers_Returns403() throws Exception {
        when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(ownerUser));

        mockMvc.perform(get("/api/users")
                .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isForbidden());
    }
}
