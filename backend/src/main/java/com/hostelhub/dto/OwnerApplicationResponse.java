package com.hostelhub.dto;

import com.hostelhub.entity.OwnerApplicationStatus;
import java.time.LocalDateTime;
import java.util.List;

public record OwnerApplicationResponse(
        Long id,
        OwnerApplicationStatus status,
        String ownerEmail,
        String personalName,
        String personalEmail,
        String personalPhone,
        String legalName,
        String panNumber,
        String businessRegistrationNumber,
        String gstNumber,
        String propertyName,
        String addressLine,
        String locality,
        String city,
        String state,
        String pinCode,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        LocalDateTime submittedAt,
        LocalDateTime decidedAt,
        List<String> requestedFields,
        List<Photo> photos,
        List<HistoryEntry> history
) {
    public record Photo(Long id, String originalName, String contentType, long sizeBytes, LocalDateTime uploadedAt, String documentType) { }
    public record HistoryEntry(Long id, String actorName, String actorRole, String action, String message, LocalDateTime createdAt) { }
}
