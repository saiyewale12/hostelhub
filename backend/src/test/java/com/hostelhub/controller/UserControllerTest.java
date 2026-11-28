package com.hostelhub.controller;

import com.hostelhub.dto.LoginRequestDTO;
import com.hostelhub.dto.LoginResponseDTO;
import com.hostelhub.dto.UserRequestDTO;
import com.hostelhub.dto.UserResponseDTO;
import com.hostelhub.entity.User;
import com.hostelhub.exception.InvalidCredentialsException;
import com.hostelhub.security.JwtService;
import com.hostelhub.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    @Mock
    private UserService userService;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UserController userController;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User("John Doe", "john@example.com", "$2a$10$hashedpassword", "1234567890", "STUDENT");
        testUser.setId(1L);
    }

    @Test
    void testLoginUser_Success() {
        LoginRequestDTO loginRequest = new LoginRequestDTO("john@example.com", "password123");
        when(userService.loginUser("john@example.com", "password123")).thenReturn(testUser);
        when(jwtService.generateToken(testUser)).thenReturn("mocked.jwt.token");

        ResponseEntity<LoginResponseDTO> response = userController.loginUser(loginRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("mocked.jwt.token", response.getBody().getToken());
        assertEquals("john@example.com", response.getBody().getEmail());
        assertEquals("John Doe", response.getBody().getName());
    }

    @Test
    void testLoginUser_InvalidCredentials() {
        LoginRequestDTO loginRequest = new LoginRequestDTO("john@example.com", "wrongpassword");
        when(userService.loginUser("john@example.com", "wrongpassword"))
                .thenThrow(new InvalidCredentialsException("Invalid email or password."));

        InvalidCredentialsException ex = assertThrows(InvalidCredentialsException.class, () -> {
            userController.loginUser(loginRequest);
        });

        assertEquals("Invalid email or password.", ex.getMessage());
    }

    @Test
    void testCreateUser_OwnerSignupGetsPendingOwnerRole() {
        UserRequestDTO requestDTO = new UserRequestDTO();
        requestDTO.setName("Owner Applicant");
        requestDTO.setEmail("owner@example.com");
        requestDTO.setPassword("password123");
        requestDTO.setPhone("9876543210");
        requestDTO.setRole("OWNER");

        when(userService.createUser(any(User.class), isNull())).thenAnswer(invocation -> {
            User arg = invocation.getArgument(0);
            arg.setId(10L);
            return arg;
        });

        ResponseEntity<UserResponseDTO> response = userController.createUser(requestDTO);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("PENDING_OWNER", response.getBody().getRole());
    }

    @Test
    void testCreateUser_PrivilegedAdminRoleDowngradedToStudent() {
        UserRequestDTO requestDTO = new UserRequestDTO();
        requestDTO.setName("Escalation Attempt");
        requestDTO.setEmail("hacker@example.com");
        requestDTO.setPassword("password123");
        requestDTO.setPhone("9876543210");
        requestDTO.setRole("SUPER_ADMIN");

        when(userService.createUser(any(User.class), isNull())).thenAnswer(invocation -> {
            User arg = invocation.getArgument(0);
            arg.setId(11L);
            return arg;
        });

        ResponseEntity<UserResponseDTO> response = userController.createUser(requestDTO);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("STUDENT", response.getBody().getRole());
    }
}
