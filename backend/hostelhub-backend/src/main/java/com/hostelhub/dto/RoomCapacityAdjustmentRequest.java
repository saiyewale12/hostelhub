package com.hostelhub.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RoomCapacityAdjustmentRequest(
    @NotNull(message = "New capacity is required")
    @Min(value = 1, message = "Capacity must be at least 1")
    Integer newCapacity,

    Integer maintenanceBeds,

    @NotBlank(message = "Reason for capacity adjustment is required")
    String reason
) {}
