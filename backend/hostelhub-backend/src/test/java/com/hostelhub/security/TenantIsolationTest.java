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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class TenantIsolationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private HostelRepository hostelRepository;

    @Autowired
    private JwtService jwtService;

    private Hostel hostelA;
    private Hostel hostelB;

    private User userA;
    private User userB;

    private String tokenUserA;

    @BeforeEach
    void setUp() {
        hostelA = new Hostel("Hostel A", "hostela@example.com", "1111111111", "Address A");
        hostelA.setId(101L);

        hostelB = new Hostel("Hostel B", "hostelb@example.com", "2222222222", "Address B");
        hostelB.setId(202L);

        userA = new User("Owner A", "usera@example.com", "$2a$10$hashedpassword", "1111111111", "OWNER");
        userA.setId(1L);
        userA.setHostel(hostelA);

        userB = new User("Owner B", "userb@example.com", "$2a$10$hashedpassword", "2222222222", "OWNER");
        userB.setId(2L);
        userB.setHostel(hostelB);

        tokenUserA = jwtService.generateToken(userA);
    }

    @Test
    void testUserAccessOwnHostelData_Succeeds200() throws Exception {
        when(userRepository.findByEmail("usera@example.com")).thenReturn(Optional.of(userA));
        when(userRepository.findById(1L)).thenReturn(Optional.of(userA));

        mockMvc.perform(get("/api/users/1")
                .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.email").value("usera@example.com"))
                .andExpect(jsonPath("$.hostelId").value(101L));
    }

    @Test
    void testUserAccessOtherHostelData_Rejected403() throws Exception {
        when(userRepository.findByEmail("usera@example.com")).thenReturn(Optional.of(userA));
        when(userRepository.findById(2L)).thenReturn(Optional.of(userB));

        mockMvc.perform(get("/api/users/2")
                .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.error").value("Forbidden"));
    }

    @Test
    @SuppressWarnings("null")
    void testUserUpdateOtherHostelUser_Rejected403() throws Exception {
        when(userRepository.findByEmail("usera@example.com")).thenReturn(Optional.of(userA));
        when(userRepository.findById(2L)).thenReturn(Optional.of(userB));

        String updateJson = "{\"name\":\"Updated User B\",\"email\":\"userb@example.com\",\"password\":\"newpassword\",\"phone\":\"2222222222\",\"role\":\"OWNER\",\"hostelId\":202}";

        mockMvc.perform(put("/api/users/2")
                .header("Authorization", "Bearer " + tokenUserA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(updateJson))
                .andExpect(status().isForbidden());
    }

    @Test
    void testUserDeleteOtherHostelUser_Rejected403() throws Exception {
        when(userRepository.findByEmail("usera@example.com")).thenReturn(Optional.of(userA));
        when(userRepository.findById(2L)).thenReturn(Optional.of(userB));

        mockMvc.perform(delete("/api/users/2")
                .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isForbidden());
    }

    @Test
    @SuppressWarnings("null")
    void testUserBypassTenantIsolationByChangingHostelIdInBody_Rejected403() throws Exception {
        when(userRepository.findByEmail("usera@example.com")).thenReturn(Optional.of(userA));
        when(userRepository.findById(1L)).thenReturn(Optional.of(userA));

        // Attempting to change hostelId to Hostel B (202L) in body while authenticated as User A (Hostel A - 101L)
        String updateJson = "{\"name\":\"User A\",\"email\":\"usera@example.com\",\"password\":\"newpassword\",\"phone\":\"1111111111\",\"role\":\"OWNER\",\"hostelId\":202}";

        mockMvc.perform(put("/api/users/1")
                .header("Authorization", "Bearer " + tokenUserA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(updateJson))
                .andExpect(status().isForbidden());
    }
}
