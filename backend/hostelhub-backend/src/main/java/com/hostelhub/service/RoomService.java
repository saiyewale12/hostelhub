package com.hostelhub.service;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.Room;
import com.hostelhub.entity.User;
import com.hostelhub.exception.ResourceAlreadyExistsException;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.RoomRepository;
import com.hostelhub.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    public RoomService(RoomRepository roomRepository, UserRepository userRepository) {
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
    }

    /**
     * Create a new room scoped to the authenticated user's hostel.
     * The hostelId is NEVER taken from the request body — it always comes from the token.
     */
    public Room createRoom(Room room) {
        User authUser = getAuthenticatedUserOrThrow();
        Hostel hostel = authUser.getHostel();

        if (roomRepository.existsByRoomNumberAndHostelId(room.getRoomNumber(), hostel.getId())) {
            throw new ResourceAlreadyExistsException(
                    "Room with number '" + room.getRoomNumber() + "' already exists in this hostel.");
        }

        validateOccupiedBedsDoNotExceedCapacity(room);

        room.setHostel(hostel);
        return roomRepository.save(room);
    }

    /**
     * Get a room by ID, enforcing tenant isolation.
     */
    public Room getRoomById(Long id) {
        User authUser = getAuthenticatedUserOrThrow();
        Long hostelId = authUser.getHostel().getId();

        return roomRepository.findByIdAndHostelId(id, hostelId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
    }

    /**
     * Get all rooms for the authenticated user's hostel.
     */
    public List<Room> getRoomsForCurrentHostel() {
        User authUser = getAuthenticatedUserOrThrow();
        return roomRepository.findByHostelId(authUser.getHostel().getId());
    }

    /**
     * Update a room. The room must belong to the authenticated user's hostel.
     * The hostelId is ignored from the request — enforced from the token.
     */
    public Room updateRoom(Long id, Room roomDetails) {
        Room existingRoom = getRoomById(id); // already enforces tenant isolation

        // If roomNumber changes, check for duplicate within the same hostel
        if (!existingRoom.getRoomNumber().equals(roomDetails.getRoomNumber())) {
            if (roomRepository.existsByRoomNumberAndHostelId(roomDetails.getRoomNumber(), existingRoom.getHostel().getId())) {
                throw new ResourceAlreadyExistsException(
                        "Room with number '" + roomDetails.getRoomNumber() + "' already exists in this hostel.");
            }
        }

        existingRoom.setRoomNumber(roomDetails.getRoomNumber());
        existingRoom.setFloor(roomDetails.getFloor());
        existingRoom.setCapacity(roomDetails.getCapacity());
        existingRoom.setOccupiedBeds(roomDetails.getOccupiedBeds());
        existingRoom.setStatus(roomDetails.getStatus());

        validateOccupiedBedsDoNotExceedCapacity(existingRoom);

        return roomRepository.save(existingRoom);
    }

    /**
     * Delete a room. The room must belong to the authenticated user's hostel.
     */
    public void deleteRoom(Long id) {
        Room room = getRoomById(id); // already enforces tenant isolation
        roomRepository.delete(room);
    }

    // ─── Private helpers ──────────────────────────────────────────────────────

    private User getAuthenticatedUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new AccessDeniedException("No authenticated user found.");
        }
        Optional<User> userOpt = userRepository.findByEmail(auth.getName());
        User user = userOpt.orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        if (user.getHostel() == null) {
            throw new AccessDeniedException("Authenticated user is not associated with any hostel.");
        }
        return user;
    }

    private void validateOccupiedBedsDoNotExceedCapacity(Room room) {
        if (room.getOccupiedBeds() != null && room.getCapacity() != null
                && room.getOccupiedBeds() > room.getCapacity()) {
            throw new IllegalArgumentException(
                    "Occupied beds (" + room.getOccupiedBeds() + ") must not exceed capacity (" + room.getCapacity() + ").");
        }
    }
}
