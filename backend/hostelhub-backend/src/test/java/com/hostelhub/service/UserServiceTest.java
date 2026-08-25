package com.hostelhub.service;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.exception.InvalidCredentialsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private HostelRepository hostelRepository;

    @InjectMocks
    private UserService userService;

    private PasswordEncoder passwordEncoder;
    private User testUser;
    private Hostel testHostel;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        String rawPassword = "password123";
        String encodedPassword = passwordEncoder.encode(rawPassword);

        testHostel = new Hostel("Sunrise Hostel", "info@sunrise.com", "9876543210", "123 Main St");
        testHostel.setId(10L);

        testUser = new User("John Doe", "john@example.com", encodedPassword, "1234567890", "STUDENT");
        testUser.setId(1L);
        testUser.setHostel(testHostel);
    }

    @Test
    void testCreateUser_WithValidHostel_Success() {
        User newUser = new User("Jane Doe", "jane@example.com", "rawpassword", "0987654321", "STUDENT");
        when(userRepository.existsByEmail(newUser.getEmail())).thenReturn(false);
        when(hostelRepository.findById(10L)).thenReturn(Optional.of(testHostel));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User savedUser = userService.createUser(newUser, 10L);

        assertNotNull(savedUser.getPassword());
        assertNotEquals("rawpassword", savedUser.getPassword());
        assertTrue(passwordEncoder.matches("rawpassword", savedUser.getPassword()));
        assertNotNull(savedUser.getHostel());
        assertEquals(10L, savedUser.getHostel().getId());
    }

    @Test
    void testCreateUser_WithNonExistingHostel_ThrowsResourceNotFoundException404() {
        User newUser = new User("Jane Doe", "jane@example.com", "rawpassword", "0987654321", "STUDENT");
        when(userRepository.existsByEmail(newUser.getEmail())).thenReturn(false);
        when(hostelRepository.findById(999L)).thenReturn(Optional.empty());

        ResourceNotFoundException ex = assertThrows(ResourceNotFoundException.class, () -> {
            userService.createUser(newUser, 999L);
        });

        assertEquals("Hostel not found with id: 999", ex.getMessage());
    }

    @Test
    void testLoginUser_Success() {
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(testUser));

        User loggedInUser = userService.loginUser("john@example.com", "password123");

        assertNotNull(loggedInUser);
        assertEquals("john@example.com", loggedInUser.getEmail());
    }

    @Test
    void testLoginUser_InvalidEmail_ThrowsException() {
        when(userRepository.findByEmail("wrong@example.com")).thenReturn(Optional.empty());

        InvalidCredentialsException ex = assertThrows(InvalidCredentialsException.class, () -> {
            userService.loginUser("wrong@example.com", "password123");
        });

        assertEquals("Invalid email or password.", ex.getMessage());
    }

    @Test
    void testLoginUser_InvalidPassword_ThrowsException() {
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(testUser));

        InvalidCredentialsException ex = assertThrows(InvalidCredentialsException.class, () -> {
            userService.loginUser("john@example.com", "wrongpassword");
        });

        assertEquals("Invalid email or password.", ex.getMessage());
    }
}
