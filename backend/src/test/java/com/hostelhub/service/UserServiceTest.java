package com.hostelhub.service;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.OwnerApplication;
import com.hostelhub.entity.OwnerApplicationPhoto;
import com.hostelhub.entity.User;
import com.hostelhub.exception.InvalidCredentialsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.OwnerApplicationRepository;
import com.hostelhub.repository.OwnerApplicationReviewRepository;
import com.hostelhub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private OwnerApplicationRepository ownerApplicationRepository;

    @Mock
    private OwnerApplicationReviewRepository ownerApplicationReviewRepository;

    @Mock
    private OwnerApplicationPhotoStorage ownerApplicationPhotoStorage;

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

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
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

    @Test
    void updateUserDoesNotAllowOwnerToChangeTargetRole() {
        User owner = new User("Owner", "owner@example.com", "encoded", "1111111111", "OWNER");
        owner.setId(2L);
        owner.setHostel(testHostel);
        authenticateAs(owner);
        when(userRepository.findByEmail(owner.getEmail())).thenReturn(Optional.of(owner));
        when(userRepository.findById(testUser.getId())).thenReturn(Optional.of(testUser));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User maliciousUpdate = new User("Updated Name", testUser.getEmail(), "", "1234567890", "SUPER_ADMIN");
        User updated = userService.updateUser(testUser.getId(), maliciousUpdate, testHostel.getId());

        assertEquals("STUDENT", updated.getRole());
        assertEquals("Updated Name", updated.getName());
    }

    @Test
    void studentCannotReadAnotherUserInSameHostel() {
        authenticateAs(testUser);
        when(userRepository.findByEmail(testUser.getEmail())).thenReturn(Optional.of(testUser));
        User otherStudent = new User("Other Student", "other@example.com", "encoded", "2222222222", "STUDENT");
        otherStudent.setId(5L);
        otherStudent.setHostel(testHostel);
        when(userRepository.findById(otherStudent.getId())).thenReturn(Optional.of(otherStudent));

        assertThrows(AccessDeniedException.class, () -> userService.getUserById(otherStudent.getId()));
    }

    @Test
    void unassignedStudentCannotListAllUsers() {
        User unassignedStudent = new User("Student", "student@example.com", "encoded", "3333333333", "STUDENT");
        unassignedStudent.setId(6L);
        authenticateAs(unassignedStudent);
        when(userRepository.findByEmail(unassignedStudent.getEmail())).thenReturn(Optional.of(unassignedStudent));

        assertThrows(AccessDeniedException.class, () -> userService.getAllUsers());
        verify(userRepository, never()).findAll();
    }

    @Test
    void deleteUserRemovesPendingOwnerApplicationsHistoryAndPhotos() {
        User admin = new User("Admin", "admin@example.com", "encoded", "0000000000", "ADMIN");
        admin.setId(99L);
        authenticateAs(admin);
        lenient().when(userRepository.findByEmail(admin.getEmail())).thenReturn(Optional.of(admin));

        User pendingOwner = new User("Pending Owner", "pending@example.com", "encoded", "4444444444", "PENDING_OWNER");
        pendingOwner.setId(14L);
        when(userRepository.findById(14L)).thenReturn(Optional.of(pendingOwner));

        OwnerApplicationPhoto photo = new OwnerApplicationPhoto();
        photo.setStorageName("legal-doc-14.pdf");
        OwnerApplication application = new OwnerApplication();
        application.setOwner(pendingOwner);
        photo.setApplication(application);
        application.getPhotos().add(photo);

        when(ownerApplicationRepository.findByOwnerIdOrderByUpdatedAtDesc(14L)).thenReturn(List.of(application));

        userService.deleteUser(14L);

        verify(ownerApplicationReviewRepository).deleteByApplicationOwnerId(14L);
        verify(ownerApplicationReviewRepository).deleteByActorId(14L);
        verify(ownerApplicationRepository).deleteAll(List.of(application));
        verify(ownerApplicationRepository).flush();
        verify(userRepository).delete(pendingOwner);
        verify(userRepository).flush();
        verify(ownerApplicationPhotoStorage).delete("legal-doc-14.pdf");
    }

    private void authenticateAs(User user) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                user.getEmail(), "", List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole()))));
    }
}
