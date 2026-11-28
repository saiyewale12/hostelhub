package com.hostelhub.controller;

import com.hostelhub.dto.LoginRequestDTO;
import com.hostelhub.dto.LoginResponseDTO;
import com.hostelhub.dto.UserRequestDTO;
import com.hostelhub.dto.UserResponseDTO;
import com.hostelhub.entity.User;
import com.hostelhub.security.JwtService;
import com.hostelhub.service.UserService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users and authentication", description = "Student registration, JWT login, and role-authorized user management")
public class UserController {

    private final UserService userService;
    private final JwtService jwtService;

    public UserController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping
    public ResponseEntity<UserResponseDTO> createUser(@Valid @RequestBody UserRequestDTO requestDTO) {
        userService.validateHostelExists(requestDTO.getHostelId());
        User user = mapToEntity(requestDTO);
        // Public registration must never grant privileged roles or permit tenant assignment.
        // Owner signups start as PENDING_OWNER until Super Admin approves their onboarding application.
        String requestedRole = requestDTO.getRole();
        if ("PENDING_OWNER".equalsIgnoreCase(requestedRole) || "OWNER".equalsIgnoreCase(requestedRole)) {
            user.setRole("PENDING_OWNER");
        } else if ("USER".equalsIgnoreCase(requestedRole)) {
            user.setRole("USER");
        } else {
            user.setRole("STUDENT");
        }
        User createdUser = userService.createUser(user, null);
        return new ResponseEntity<>(mapToResponseDTO(createdUser), HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> loginUser(@Valid @RequestBody LoginRequestDTO loginRequest) {
        User user = userService.loginUser(loginRequest.getEmail(), loginRequest.getPassword());
        String token = jwtService.generateToken(user);
        LoginResponseDTO responseDTO = new LoginResponseDTO(
                token,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole()
        );
        return ResponseEntity.ok(responseDTO);
    }

    @GetMapping
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<UserResponseDTO>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        List<UserResponseDTO> responseDTOs = users.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responseDTOs);
    }

    @GetMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<UserResponseDTO> getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(mapToResponseDTO(user));
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<UserResponseDTO> updateUser(@PathVariable Long id, @Valid @RequestBody UserRequestDTO requestDTO) {
        User userDetails = mapToEntity(requestDTO);
        User updatedUser = userService.updateUser(id, userDetails, requestDTO.getHostelId());
        return ResponseEntity.ok(mapToResponseDTO(updatedUser));
    }

    @DeleteMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    private User mapToEntity(UserRequestDTO dto) {
        User user = new User();
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setPassword(dto.getPassword());
        user.setPhone(dto.getPhone());
        user.setRole(dto.getRole());
        return user;
    }

    private UserResponseDTO mapToResponseDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        if (user.getHostel() != null) {
            dto.setHostelId(user.getHostel().getId());
        }
        return dto;
    }
}

