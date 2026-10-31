package com.hostelhub.repository;

import com.hostelhub.entity.Room;
import com.hostelhub.entity.RoomApprovalStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByHostelId(Long hostelId);

    boolean existsByRoomNumberAndHostelId(String roomNumber, Long hostelId);

    Optional<Room> findByIdAndHostelId(Long id, Long hostelId);

    List<Room> findByApprovalStatus(RoomApprovalStatus approvalStatus);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r WHERE r.id = :id")
    Optional<Room> findByIdForUpdate(@Param("id") Long id);
}

