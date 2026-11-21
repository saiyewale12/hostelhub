package com.hostelhub.dto;

import jakarta.validation.constraints.NotBlank;

public record ProposalActionRequest(
        @NotBlank(message = "Action must be ACCEPT, REJECT, or REQUEST_CHANGES") String action,

        String notes,

        String passportPhotoUrl,

        String aadharCardUrl,

        String aadharNumber) {
    public ProposalActionRequest(String action, String notes) {
        this(action, notes, null, null, null);
    }
}
