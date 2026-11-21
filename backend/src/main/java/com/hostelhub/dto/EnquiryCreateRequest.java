package com.hostelhub.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record EnquiryCreateRequest(
    @NotNull(message = "Room ID is required")
    Long roomId,

    @NotNull(message = "Requested beds is required")
    @Min(value = 1, message = "Requested beds must be at least 1")
    Integer requestedBeds,

    @NotNull(message = "Preferred move-in date is required")
    LocalDate preferredMoveInDate,

    String message
) {}
