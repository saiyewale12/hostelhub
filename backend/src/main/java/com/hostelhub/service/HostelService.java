package com.hostelhub.service;

import com.hostelhub.dto.HostelRequestDTO;
import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.exception.ResourceAlreadyExistsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class HostelService {

    private final HostelRepository hostelRepository;
    private final UserRepository userRepository;

    public HostelService(HostelRepository hostelRepository, UserRepository userRepository) {
        this.hostelRepository = hostelRepository;
        this.userRepository = userRepository;
    }

    public Hostel createHostel(Hostel hostel) {
        if (hostelRepository.existsByEmail(hostel.getEmail())) {
            throw new ResourceAlreadyExistsException("Hostel with email " + hostel.getEmail() + " already exists.");
        }
        return hostelRepository.save(hostel);
    }

    public Hostel getHostelById(Long id) {
        return hostelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hostel not found with id: " + id));
    }

    public List<Hostel> getAllHostels() {
        return hostelRepository.findAll();
    }

    public Hostel getMyHostel() {
        User currentUser = requireCurrentUser();
        if (currentUser.getHostel() == null) {
            throw new ResourceNotFoundException("No hostel property is currently linked to your account.");
        }
        return getHostelById(currentUser.getHostel().getId());
    }

    @Transactional
    public Hostel updateMyHostel(HostelRequestDTO dto) {
        Hostel hostel = getMyHostel();
        String nextEmail = dto.getEmail().trim();
        if (!nextEmail.equalsIgnoreCase(hostel.getEmail()) && hostelRepository.existsByEmail(nextEmail)) {
            throw new ResourceAlreadyExistsException("Hostel with email " + nextEmail + " already exists.");
        }
        hostel.setName(dto.getName().trim());
        hostel.setEmail(nextEmail);
        hostel.setPhone(dto.getPhone().trim());
        hostel.setAddress(dto.getAddress().trim());
        hostel.setPropertyType(trimToNull(dto.getPropertyType()));
        hostel.setDescription(trimToNull(dto.getDescription()));
        hostel.setAmenities(trimToNull(dto.getAmenities()));
        hostel.setImageUrl(trimToNull(dto.getImageUrl()));
        return hostelRepository.save(hostel);
    }

    @Transactional
    public Hostel updateMyHostelImage(String imageUrl) {
        Hostel hostel = getMyHostel();
        hostel.setImageUrl(trimToNull(imageUrl));
        return hostelRepository.save(hostel);
    }

    private User requireCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new AccessDeniedException("Authentication required.");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new AccessDeniedException("Authenticated user not found."));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
