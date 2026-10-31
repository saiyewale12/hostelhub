package com.hostelhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OwnerApplicationDecisionRequest(
        @NotBlank String decision,
        @NotBlank @Size(max = 2000) String message
) { }
