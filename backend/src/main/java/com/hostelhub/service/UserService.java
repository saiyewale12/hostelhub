package com.hostelhub.service;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.entity.Role;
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
    private final com.hostelhub.repository.OwnerApplicationRepository ownerApplicationRepository;
    private final com.hostelhub.repository.OwnerApplicationReviewRepository ownerApplicationReviewRepository;
    private final OwnerApplicationPhotoStorage ownerApplicationPhotoStorage;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository, HostelRepository hostelRepository) {
        this(userRepository, hostelRepository, null, null, null);
    }

    @org.springframework.beans.factory.annotation.Autowired
    public UserService(
            UserRepository userRepository,
            HostelRepository hostelRepository,
            com.hostelhub.repository.OwnerApplicationRepository ownerApplicationRepository,
            com.hostelhub.repository.OwnerApplicationReviewRepository ownerApplicationReviewRepository,
            OwnerApplicationPhotoStorage ownerApplicationPhotoStorage) {
        this.userRepository = userRepository;
        this.hostelRepository = hostelRepository;
        this.ownerApplicationRepository = ownerApplicationRepository;
        this.ownerApplicationReviewRepository = ownerApplicationReviewRepository;
        this.ownerApplicationPhotoStorage = ownerApplicationPhotoStorage;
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
        User authUser = getAuthenticatedUser()
                .orElseThrow(() -> new AccessDeniedException("Authentication is required."));
        if (Role.isAdmin(authUser.getRole())) {
            return userRepository.findAll();
        }
        if (isPropertyAdministrator(authUser) && authUser.getHostel() != null) {
            return userRepository.findByHostelId(authUser.getHostel().getId());
        }
        throw new AccessDeniedException("You are not authorized to view user accounts.");
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public void validateHostelExists(Long hostelId) {
        if (hostelId != null && hostelRepository.findById(hostelId).isEmpty()) {
            throw new ResourceNotFoundException("Hostel not found with id: " + hostelId);
        }
    }

    public User updateUser(Long id, User userDetails, Long hostelIdRequest) {
        User user = getUserById(id);
        
        if (hostelIdRequest != null && (user.getHostel() == null
                || !user.getHostel().getId().equals(hostelIdRequest))) {
            throw new AccessDeniedException("User property assignment must use an authorized assignment workflow.");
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
        // Role changes require a dedicated privileged workflow; profile updates must not escalate roles.
        
        return userRepository.save(user);
    }

    /**
     * Delete a user after removing dependent owner-onboarding records and stored files
     * so PostgreSQL foreign keys never block user deletion.
     */
    @org.springframework.transaction.annotation.Transactional
    public void deleteUser(Long id) {
        User user = getUserById(id);
        var storedFilesToDelete = new java.util.ArrayList<String>();

        if (ownerApplicationRepository != null) {
            var applications = ownerApplicationRepository.findByOwnerIdOrderByUpdatedAtDesc(id);
            if (applications != null) {
                for (var application : applications) {
                    if (application.getPhotos() != null) {
                        for (var photo : application.getPhotos()) {
                            if (photo.getStorageName() != null) {
                                storedFilesToDelete.add(photo.getStorageName());
                            }
                        }
                    }
                }
            }
            if (ownerApplicationReviewRepository != null) {
                ownerApplicationReviewRepository.deleteByApplicationOwnerId(id);
                ownerApplicationReviewRepository.deleteByActorId(id);
            }
            if (applications != null && !applications.isEmpty()) {
                ownerApplicationRepository.deleteAll(applications);
                ownerApplicationRepository.flush();
            }
        } else if (ownerApplicationReviewRepository != null) {
            ownerApplicationReviewRepository.deleteByActorId(id);
        }

        userRepository.delete(user);
        userRepository.flush();

        if (ownerApplicationPhotoStorage != null) {
            for (String storageName : storedFilesToDelete) {
                ownerApplicationPhotoStorage.delete(storageName);
            }
        }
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
        User authUser = getAuthenticatedUser()
                .orElseThrow(() -> new AccessDeniedException("Authentication is required."));
        if (Role.isAdmin(authUser.getRole()) || authUser.getId().equals(targetUser.getId())) {
            return;
        }
        if (isPropertyAdministrator(authUser) && authUser.getHostel() != null
                && targetUser.getHostel() != null
                && authUser.getHostel().getId().equals(targetUser.getHostel().getId())) {
            return;
        }
        throw new AccessDeniedException("You are not authorized to access this user account.");
    }

    private boolean isPropertyAdministrator(User user) {
        return Role.isOwner(user.getRole());
    }
}

