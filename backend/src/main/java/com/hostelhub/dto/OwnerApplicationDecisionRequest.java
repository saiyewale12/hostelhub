package com.hostelhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record OwnerApplicationDecisionRequest(
        @NotBlank String decision,
        @NotBlank @Size(max = 2000) String message,
        List<String> requestedFields
) {
    public OwnerApplicationDecisionRequest(String decision, String message) {
        this(decision, message, List.of());
    }
}
