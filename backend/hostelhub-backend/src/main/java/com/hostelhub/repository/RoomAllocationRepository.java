package com.hostelhub.repository;

import com.hostelhub.entity.AllocationStatus;
import com.hostelhub.entity.AllocationType;
import com.hostelhub.entity.RoomAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomAllocationRepository extends JpaRepository<RoomAllocation, Long> {

    List<RoomAllocation> findByRoomIdOrderByCreatedAtDesc(Long roomId);

    List<RoomAllocation> findByRoomIdAndStatus(Long roomId, AllocationStatus status);

    boolean existsByRoomIdAndStatusAndAllocationType(Long roomId, AllocationStatus status, AllocationType allocationType);

    boolean existsByRoomIdAndBedNumberAndStatus(Long roomId, Integer bedNumber, AllocationStatus status);

    long countByRoomIdAndStatus(Long roomId, AllocationStatus status);

    @Query("SELECT ra FROM RoomAllocation ra JOIN ra.room r WHERE r.hostel.id = :hostelId ORDER BY ra.createdAt DESC")
    List<RoomAllocation> findByHostelId(@Param("hostelId") Long hostelId);

    boolean existsByRoomIdAndUserIdAndStatus(Long roomId, Long userId, AllocationStatus status);
}
