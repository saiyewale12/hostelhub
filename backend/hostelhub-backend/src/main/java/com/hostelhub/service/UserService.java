package com.hostelhub.service;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.exception.InvalidCredentialsException;
import com.hostelhub.exception.ResourceAlreadyExistsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final HostelRepository hostelRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository, HostelRepository hostelRepository) {
        this.userRepository = userRepository;
        this.hostelRepository = hostelRepository;
    }

    public User createUser(User user, Long hostelId) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new ResourceAlreadyExistsException("User with email " + user.getEmail() + " already exists.");
        }
        if (hostelId != null) {
            Hostel hostel = hostelRepository.findById(hostelId)
                    .orElseThrow(() -> new ResourceNotFoundException("Hostel not found with id: " + hostelId));
            user.setHostel(hostel);
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    public User getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        validateTenantAccess(user);
        return user;
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public List<User> getAllUsers() {
        Optional<User> authUserOpt = getAuthenticatedUser();
        if (authUserOpt.isPresent() && authUserOpt.get().getHostel() != null) {
            return userRepository.findByHostelId(authUserOpt.get().getHostel().getId());
        }
        return userRepository.findAll();
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public User updateUser(Long id, User userDetails, Long hostelIdRequest) {
        User user = getUserById(id);
        
        Optional<User> authUserOpt = getAuthenticatedUser();
        if (authUserOpt.isPresent() && authUserOpt.get().getHostel() != null) {
            Long authHostelId = authUserOpt.get().getHostel().getId();
            if (hostelIdRequest != null && !authHostelId.equals(hostelIdRequest)) {
                throw new AccessDeniedException("Cross-tenant access denied: Cannot reassign user to another hostel.");
            }
        }

        if (!user.getEmail().equals(userDetails.getEmail()) && userRepository.existsByEmail(userDetails.getEmail())) {
            throw new ResourceAlreadyExistsException("Email " + userDetails.getEmail() + " is already in use by another account.");
        }
        
        user.setName(userDetails.getName());
        user.setEmail(userDetails.getEmail());
        if (userDetails.getPassword() != null && !userDetails.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(userDetails.getPassword()));
        }
        user.setPhone(userDetails.getPhone());
        user.setRole(userDetails.getRole());
        
        return userRepository.save(user);
    }

    public void deleteUser(Long id) {
        User user = getUserById(id);
        userRepository.delete(user);
    }

    public User loginUser(String email, String rawPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password."));

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password.");
        }

        return user;
    }

    private Optional<User> getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getName() != null) {
            return userRepository.findByEmail(auth.getName());
        }
        return Optional.empty();
    }

    private void validateTenantAccess(User targetUser) {
        Optional<User> authUserOpt = getAuthenticatedUser();
        if (authUserOpt.isPresent()) {
            User authUser = authUserOpt.get();
            if (authUser.getHostel() != null && targetUser.getHostel() != null) {
                if (!authUser.getHostel().getId().equals(targetUser.getHostel().getId())) {
                    throw new AccessDeniedException("Cross-tenant access denied.");
                }
            }
        }
    }
}
