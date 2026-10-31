package com.hostelhub.controller;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.UserRepository;
import com.hostelhub.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class HostelControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HostelRepository hostelRepository;

    @MockitoBean
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    private User adminUser;
    private String adminToken;
    private Hostel testHostel;

    @BeforeEach
    void setUp() {
        adminUser = new User("Super Admin", "admin@example.com", "$2a$10$hashedpassword", "1111111111", "SUPER_ADMIN");
        adminUser.setId(1L);
        adminToken = jwtService.generateToken(adminUser);

        testHostel = new Hostel("Sunrise Hostel", "info@sunrise.com", "9876543210", "123 Main St");
        testHostel.setId(100L);
    }

    @Test
    @SuppressWarnings("null")
    void testCreateHostel_ReturnsGeneratedIdAndStatus201() throws Exception {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(adminUser));
        when(hostelRepository.existsByEmail("info@sunrise.com")).thenReturn(false);
        when(hostelRepository.save(any(Hostel.class))).thenReturn(testHostel);

        String hostelJson = "{\"name\":\"Sunrise Hostel\",\"email\":\"info@sunrise.com\",\"phone\":\"9876543210\",\"address\":\"123 Main St\"}";

        mockMvc.perform(post("/api/hostels")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(hostelJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(100L))
                .andExpect(jsonPath("$.name").value("Sunrise Hostel"))
                .andExpect(jsonPath("$.email").value("info@sunrise.com"))
                .andExpect(jsonPath("$.phone").value("9876543210"))
                .andExpect(jsonPath("$.address").value("123 Main St"));
    }

    @Test
    void testGetHostelById_ReturnsHostel() throws Exception {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(adminUser));
        when(hostelRepository.findById(100L)).thenReturn(Optional.of(testHostel));

        mockMvc.perform(get("/api/hostels/100")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100L))
                .andExpect(jsonPath("$.name").value("Sunrise Hostel"))
                .andExpect(jsonPath("$.email").value("info@sunrise.com"));
    }

    @Test
    void testGetAllHostels_ReturnsList() throws Exception {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(adminUser));
        when(hostelRepository.findAll()).thenReturn(Collections.singletonList(testHostel));

        mockMvc.perform(get("/api/hostels")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(100L))
                .andExpect(jsonPath("$[0].name").value("Sunrise Hostel"));
    }
}
