package com.hostelhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OwnerApplicationReplyRequest(@NotBlank @Size(max = 2000) String message) { }
