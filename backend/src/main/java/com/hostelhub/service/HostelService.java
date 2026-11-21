package com.hostelhub.service;

import com.hostelhub.entity.Hostel;
import com.hostelhub.exception.ResourceAlreadyExistsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.HostelRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HostelService {

    private final HostelRepository hostelRepository;

    public HostelService(HostelRepository hostelRepository) {
        this.hostelRepository = hostelRepository;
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
}
