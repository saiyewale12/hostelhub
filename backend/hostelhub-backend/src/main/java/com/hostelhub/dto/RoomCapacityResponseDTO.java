package com.hostelhub.dto;

import com.hostelhub.entity.RoomStatus;
import java.util.List;

public record RoomCapacityResponseDTO(
    Long roomId,
    String roomNumber,
    Integer floor,
    Integer totalCapacity,
    Integer confirmedOccupiedBeds,
    Integer maintenanceBeds,
    Integer availableVacancies,
    RoomStatus status,
    String approvalStatus,
    String publicationStatus,
    boolean advertisementActive,
    List<RoomCapacityAdjustmentDTO> adjustmentHistory
) {}
