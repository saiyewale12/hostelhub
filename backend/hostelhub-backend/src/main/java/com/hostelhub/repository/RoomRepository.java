package com.hostelhub.repository;

import com.hostelhub.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByHostelId(Long hostelId);

    boolean existsByRoomNumberAndHostelId(String roomNumber, Long hostelId);

    Optional<Room> findByIdAndHostelId(Long id, Long hostelId);
}
