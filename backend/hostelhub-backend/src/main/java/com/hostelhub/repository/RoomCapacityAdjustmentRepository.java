package com.hostelhub.repository;

import com.hostelhub.entity.RoomCapacityAdjustment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomCapacityAdjustmentRepository extends JpaRepository<RoomCapacityAdjustment, Long> {

    List<RoomCapacityAdjustment> findByRoomIdOrderByCreatedAtDesc(Long roomId);
}
