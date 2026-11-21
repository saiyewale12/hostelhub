package com.hostelhub.controller;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.OwnerApplication;
import com.hostelhub.entity.OwnerApplicationStatus;
import com.hostelhub.entity.Room;
import com.hostelhub.entity.RoomStatus;
import com.hostelhub.entity.User;
import com.hostelhub.repository.RoomRepository;
import com.hostelhub.repository.OwnerApplicationRepository;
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

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class RoomControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private RoomRepository roomRepository;

    @MockitoBean
    private OwnerApplicationRepository ownerApplicationRepository;

    @Autowired
    private JwtService jwtService;

    private Hostel hostelA;
    private Hostel hostelB;

    private User adminA;
    private User adminB;
    private User studentA;

    private String tokenAdminA;
    private String tokenAdminB;
    private String tokenStudentA;

    private Room roomA;

    @BeforeEach
    void setUp() {
        hostelA = new Hostel("Hostel A", "hostela@example.com", "1111111111", "Address A");
        hostelA.setId(101L);

        hostelB = new Hostel("Hostel B", "hostelb@example.com", "2222222222", "Address B");
        hostelB.setId(202L);

        adminA = new User("Owner A", "admina@example.com", "$2a$10$hashedpassword", "1111111111", "OWNER");
        adminA.setId(1L);
        adminA.setHostel(hostelA);

        adminB = new User("Owner B", "adminb@example.com", "$2a$10$hashedpassword", "2222222222", "OWNER");
        adminB.setId(2L);
        adminB.setHostel(hostelB);

        studentA = new User("Student A", "studenta@example.com", "$2a$10$hashedpassword", "3333333333", "STUDENT");
        studentA.setId(3L);
        studentA.setHostel(hostelA);

        OwnerApplication approvedA = new OwnerApplication();
        approvedA.setOwner(adminA);
        approvedA.setStatus(OwnerApplicationStatus.APPROVED);
        when(ownerApplicationRepository.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(101L)).thenReturn(Optional.of(approvedA));
        OwnerApplication approvedB = new OwnerApplication();
        approvedB.setOwner(adminB);
        approvedB.setStatus(OwnerApplicationStatus.APPROVED);
        when(ownerApplicationRepository.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(202L)).thenReturn(Optional.of(approvedB));

        tokenAdminA = jwtService.generateToken(adminA);
        tokenAdminB = jwtService.generateToken(adminB);
        tokenStudentA = jwtService.generateToken(studentA);

        roomA = new Room();
        roomA.setId(10L);
        roomA.setRoomNumber("101");
        roomA.setFloor(1);
        roomA.setCapacity(3);
        roomA.setOccupiedBeds(1);
        roomA.setStatus(RoomStatus.AVAILABLE);
        roomA.setHostel(hostelA);
    }

    // ─── 1. Create room (Hostel A admin) → 201 ────────────────────────────────
    @Test
    void testCreateRoom_AuthorizedAdmin_Returns201() throws Exception {
        when(userRepository.findByEmail("admina@example.com")).thenReturn(Optional.of(adminA));
        when(roomRepository.existsByRoomNumberAndHostelId("101", 101L)).thenReturn(false);
        when(roomRepository.save(any(Room.class))).thenReturn(roomA);

        String body = "{\"roomNumber\":\"101\",\"floor\":1,\"capacity\":3,\"occupiedBeds\":1,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(post("/api/rooms")
                .header("Authorization", "Bearer " + tokenAdminA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roomNumber").value("101"))
                .andExpect(jsonPath("$.hostelId").value(101L));
    }

    // ─── 2. Retrieve room as Hostel A user → 200 ──────────────────────────────
    @Test
    void testGetRoomById_SameTenant_Returns200() throws Exception {
        when(userRepository.findByEmail("admina@example.com")).thenReturn(Optional.of(adminA));
        when(roomRepository.findByIdAndHostelId(10L, 101L)).thenReturn(Optional.of(roomA));

        mockMvc.perform(get("/api/rooms/10")
                .header("Authorization", "Bearer " + tokenAdminA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(10L))
                .andExpect(jsonPath("$.hostelId").value(101L));
    }

    // ─── 3. Retrieve Hostel A room as Hostel B user → 404 (not found) ─────────
    @Test
    void testGetRoomById_CrossTenant_Rejected() throws Exception {
        when(userRepository.findByEmail("adminb@example.com")).thenReturn(Optional.of(adminB));
        // Room 10 belongs to hostelA (101); hostelB (202) cannot see it
        when(roomRepository.findByIdAndHostelId(10L, 202L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/rooms/10")
                .header("Authorization", "Bearer " + tokenAdminB))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    // ─── 4. List rooms for Hostel A ───────────────────────────────────────────
    @Test
    void testGetRoomsForCurrentHostel_Returns200() throws Exception {
        when(userRepository.findByEmail("admina@example.com")).thenReturn(Optional.of(adminA));
        when(roomRepository.findByHostelId(101L)).thenReturn(List.of(roomA));

        mockMvc.perform(get("/api/rooms")
                .header("Authorization", "Bearer " + tokenAdminA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].hostelId").value(101L));
    }

    @Test
    void testRejectedPropertyApplicationCannotAccessRooms_Returns403() throws Exception {
        OwnerApplication rejected = new OwnerApplication();
        rejected.setOwner(adminA);
        rejected.setStatus(OwnerApplicationStatus.REJECTED);
        when(ownerApplicationRepository.findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(101L)).thenReturn(Optional.of(rejected));
        when(userRepository.findByEmail("admina@example.com")).thenReturn(Optional.of(adminA));

        mockMvc.perform(get("/api/rooms")
                .header("Authorization", "Bearer " + tokenAdminA))
                .andExpect(status().isForbidden());
    }

    // ─── 5. Update Hostel A room as Hostel A admin → 200 ─────────────────────
    @Test
    void testUpdateRoom_SameTenant_Returns200() throws Exception {
        when(userRepository.findByEmail("admina@example.com")).thenReturn(Optional.of(adminA));
        when(roomRepository.findByIdAndHostelId(10L, 101L)).thenReturn(Optional.of(roomA));
        when(roomRepository.existsByRoomNumberAndHostelId("101", 101L)).thenReturn(true); // same number, no dup check needed
        when(roomRepository.save(any(Room.class))).thenReturn(roomA);

        String body = "{\"roomNumber\":\"101\",\"floor\":1,\"capacity\":3,\"occupiedBeds\":2,\"status\":\"OCCUPIED\"}";

        mockMvc.perform(put("/api/rooms/10")
                .header("Authorization", "Bearer " + tokenAdminA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk());
    }

    // ─── 6. Update Hostel A room from Hostel B → 404 (tenant isolated) ────────
    @Test
    void testUpdateRoom_CrossTenant_Rejected() throws Exception {
        when(userRepository.findByEmail("adminb@example.com")).thenReturn(Optional.of(adminB));
        when(roomRepository.findByIdAndHostelId(10L, 202L)).thenReturn(Optional.empty());

        String body = "{\"roomNumber\":\"101\",\"floor\":1,\"capacity\":3,\"occupiedBeds\":1,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(put("/api/rooms/10")
                .header("Authorization", "Bearer " + tokenAdminB)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isNotFound());
    }

    // ─── 7. Delete Hostel A room from Hostel B → 404 (tenant isolated) ────────
    @Test
    void testDeleteRoom_CrossTenant_Rejected() throws Exception {
        when(userRepository.findByEmail("adminb@example.com")).thenReturn(Optional.of(adminB));
        when(roomRepository.findByIdAndHostelId(10L, 202L)).thenReturn(Optional.empty());

        mockMvc.perform(delete("/api/rooms/10")
                .header("Authorization", "Bearer " + tokenAdminB))
                .andExpect(status().isNotFound());
    }

    // ─── 8. Invalid capacity → 400 ────────────────────────────────────────────
    @Test
    void testCreateRoom_InvalidCapacity_Returns400() throws Exception {
        when(userRepository.findByEmail("admina@example.com")).thenReturn(Optional.of(adminA));

        String body = "{\"roomNumber\":\"102\",\"floor\":1,\"capacity\":0,\"occupiedBeds\":0,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(post("/api/rooms")
                .header("Authorization", "Bearer " + tokenAdminA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    // ─── 9. Negative occupiedBeds → 400 ──────────────────────────────────────
    @Test
    void testCreateRoom_NegativeOccupiedBeds_Returns400() throws Exception {
        when(userRepository.findByEmail("admina@example.com")).thenReturn(Optional.of(adminA));

        String body = "{\"roomNumber\":\"103\",\"floor\":1,\"capacity\":3,\"occupiedBeds\":-1,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(post("/api/rooms")
                .header("Authorization", "Bearer " + tokenAdminA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    // ─── 10. Student attempting room creation → 403 ───────────────────────────
    @Test
    void testCreateRoom_StudentRole_Returns403() throws Exception {
        when(userRepository.findByEmail("studenta@example.com")).thenReturn(Optional.of(studentA));

        String body = "{\"roomNumber\":\"104\",\"floor\":1,\"capacity\":3,\"occupiedBeds\":0,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(post("/api/rooms")
                .header("Authorization", "Bearer " + tokenStudentA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isForbidden());
    }

    // ─── 11. Student attempting room update → 403 ─────────────────────────────
    @Test
    void testUpdateRoom_StudentRole_Returns403() throws Exception {
        when(userRepository.findByEmail("studenta@example.com")).thenReturn(Optional.of(studentA));

        String body = "{\"roomNumber\":\"101\",\"floor\":1,\"capacity\":3,\"occupiedBeds\":0,\"status\":\"AVAILABLE\"}";

        mockMvc.perform(put("/api/rooms/10")
                .header("Authorization", "Bearer " + tokenStudentA)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isForbidden());
    }

    // ─── 12. Student attempting room delete → 403 ─────────────────────────────
    @Test
    void testDeleteRoom_StudentRole_Returns403() throws Exception {
        when(userRepository.findByEmail("studenta@example.com")).thenReturn(Optional.of(studentA));

        mockMvc.perform(delete("/api/rooms/10")
                .header("Authorization", "Bearer " + tokenStudentA))
                .andExpect(status().isForbidden());
    }
}
