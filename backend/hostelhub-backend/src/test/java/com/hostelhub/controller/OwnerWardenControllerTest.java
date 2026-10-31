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
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OwnerWardenControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HostelRepository hostelRepository;

    @MockitoBean
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    private Hostel hostel;
    private User ownerUser;
    private User wardenUser;
    private User studentUser;

    private String ownerToken;
    private String studentToken;

    @BeforeEach
    void setUp() {
        hostel = new Hostel("Sai Hostel", "sai@hostelhub.local", "9876543210", "Pune, Maharashtra");
        hostel.setId(10L);

        ownerUser = new User("Owner Ramesh", "owner@hostelhub.local", "$2a$10$hashedpassword", "9876543210", "OWNER");
        ownerUser.setId(1L);
        ownerUser.setHostel(hostel);

        wardenUser = new User("Warden Suresh", "warden@hostelhub.local", "$2a$10$hashedpassword", "9876543211", "WARDEN");
        wardenUser.setId(2L);
        wardenUser.setHostel(hostel);

        studentUser = new User("Student Rahul", "student@hostelhub.local", "$2a$10$hashedpassword", "9876543212", "STUDENT");
        studentUser.setId(3L);

        ownerToken = jwtService.generateToken(ownerUser);
        studentToken = jwtService.generateToken(studentUser);
    }

    @Test
    void testOwnerCanGetWardens_200() throws Exception {
        when(userRepository.findByEmail("owner@hostelhub.local")).thenReturn(Optional.of(ownerUser));
        when(userRepository.findByHostelId(10L)).thenReturn(List.of(wardenUser));

        mockMvc.perform(get("/api/owner/wardens")
                .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Warden Suresh"))
                .andExpect(jsonPath("$[0].role").value("WARDEN"));
    }

    @Test
    void testOwnerCanCreateWarden_201() throws Exception {
        when(userRepository.findByEmail("owner@hostelhub.local")).thenReturn(Optional.of(ownerUser));
        when(userRepository.existsByEmail("newwarden@hostelhub.local")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(99L);
            return u;
        });

        String payload = """
                {
                    "name": "New Warden",
                    "email": "newwarden@hostelhub.local",
                    "password": "Password!2026",
                    "phone": "9876543299"
                }
                """;

        mockMvc.perform(post("/api/owner/wardens")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("New Warden"))
                .andExpect(jsonPath("$.email").value("newwarden@hostelhub.local"))
                .andExpect(jsonPath("$.role").value("WARDEN"))
                .andExpect(jsonPath("$.hostelId").value(10L));
    }

    @Test
    void testStudentCannotAccessOwnerWardens_403() throws Exception {
        when(userRepository.findByEmail("student@hostelhub.local")).thenReturn(Optional.of(studentUser));

        mockMvc.perform(get("/api/owner/wardens")
                .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void testUnauthenticatedCannotAccessOwnerWardens_401() throws Exception {
        mockMvc.perform(get("/api/owner/wardens"))
                .andExpect(status().isUnauthorized());
    }
}
