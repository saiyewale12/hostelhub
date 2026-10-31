package com.hostelhub.dto;

import java.time.LocalDateTime;

public record RoomCapacityAdjustmentDTO(
    Long id,
    Long adjustedByUserId,
    String adjustedByUserName,
    Integer previousCapacity,
    Integer newCapacity,
    Integer previousMaintenanceBeds,
    Integer newMaintenanceBeds,
    String reason,
    LocalDateTime createdAt
) {}
