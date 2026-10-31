package com.hostelhub.controller;

import com.hostelhub.dto.UserResponseDTO;
import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.exception.ResourceAlreadyExistsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/owner/wardens")
@Tag(name = "Owner Warden Management", description = "Endpoints for hostel owners to create and manage wardens for their hostel")
@SecurityRequirement(name = "bearerAuth")
public class OwnerWardenController {

    private final UserRepository userRepository;
    private final HostelRepository hostelRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public OwnerWardenController(UserRepository userRepository, HostelRepository hostelRepository) {
        this.userRepository = userRepository;
        this.hostelRepository = hostelRepository;
    }

    public record CreateWardenRequest(
            @NotBlank(message = "Name must not be blank") String name,
            @NotBlank(message = "Email must not be blank") @Email(message = "Email must be valid") String email,
            @NotBlank(message = "Password must not be blank") String password,
            @NotBlank(message = "Phone must not be blank") String phone
    ) {}

    private User getAuthenticatedUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));
    }

    private Hostel getHostelForOwner(User user) {
        if ("SUPER_ADMIN".equalsIgnoreCase(user.getRole()) || "ADMIN".equalsIgnoreCase(user.getRole())) {
            if (user.getHostel() != null) return user.getHostel();
            return hostelRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No hostel found in system."));
        }
        if (user.getHostel() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You do not have an active hostel assigned to your owner account.");
        }
        return user.getHostel();
    }

    @GetMapping
    @Operation(summary = "List all wardens for current owner's hostel")
    public ResponseEntity<List<UserResponseDTO>> getWardensForHostel() {
        User owner = getAuthenticatedUserOrThrow();
        Hostel hostel = getHostelForOwner(owner);

        List<UserResponseDTO> wardens = userRepository.findByHostelId(hostel.getId()).stream()
                .filter(u -> "WARDEN".equalsIgnoreCase(u.getRole()))
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(wardens);
    }

    @PostMapping
    @Operation(summary = "Create a new warden for current owner's hostel")
    public ResponseEntity<UserResponseDTO> createWarden(@Valid @RequestBody CreateWardenRequest request) {
        User owner = getAuthenticatedUserOrThrow();
        Hostel hostel = getHostelForOwner(owner);

        if (userRepository.existsByEmail(request.email().trim().toLowerCase())) {
            throw new ResourceAlreadyExistsException("A user with email " + request.email() + " already exists.");
        }

        User warden = new User();
        warden.setName(request.name().trim());
        warden.setEmail(request.email().trim().toLowerCase());
        warden.setPassword(passwordEncoder.encode(request.password()));
        warden.setPhone(request.phone().trim());
        warden.setRole("WARDEN");
        warden.setHostel(hostel);

        User saved = userRepository.save(warden);
        return new ResponseEntity<>(mapToResponseDTO(saved), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Remove a warden from current owner's hostel")
    public ResponseEntity<Void> deleteWarden(@PathVariable Long id) {
        User owner = getAuthenticatedUserOrThrow();
        Hostel hostel = getHostelForOwner(owner);

        User warden = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warden not found with id: " + id));

        if (!"WARDEN".equalsIgnoreCase(warden.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Target user is not a warden.");
        }

        if (warden.getHostel() == null || !warden.getHostel().getId().equals(hostel.getId())) {
            throw new AccessDeniedException("You can only manage wardens for your own hostel.");
        }

        userRepository.delete(warden);
        return ResponseEntity.noContent().build();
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
