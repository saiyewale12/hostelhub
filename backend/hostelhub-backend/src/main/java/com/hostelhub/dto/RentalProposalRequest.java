package com.hostelhub.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record RentalProposalRequest(
    @NotNull(message = "Monthly rent is required")
    @DecimalMin(value = "0.0", message = "Monthly rent must be >= 0")
    BigDecimal monthlyRent,

    @NotNull(message = "Security deposit is required")
    @DecimalMin(value = "0.0", message = "Security deposit must be >= 0")
    BigDecimal securityDeposit,

    BigDecimal additionalRecurringCharges,
    BigDecimal oneTimeCharges,
    BigDecimal discountAmount,
    String currency,

    @NotNull(message = "Proposed move-in date is required")
    LocalDate proposedMoveInDate,

    @NotNull(message = "Requested beds is required")
    @Min(value = 1, message = "Requested beds must be at least 1")
    Integer requestedBeds,

    String termsAndConditions
) {}
