package com.hostelhub.dto;

import com.hostelhub.entity.ProposalStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record RentalProposalResponseDTO(
    Long id,
    Long enquiryId,
    Integer version,
    Long proposedByUserId,
    String proposedByUserName,
    BigDecimal monthlyRent,
    BigDecimal securityDeposit,
    BigDecimal additionalRecurringCharges,
    BigDecimal oneTimeCharges,
    BigDecimal discountAmount,
    String currency,
    LocalDate proposedMoveInDate,
    Integer requestedBeds,
    String termsAndConditions,
    ProposalStatus status,
    String studentNotes,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
