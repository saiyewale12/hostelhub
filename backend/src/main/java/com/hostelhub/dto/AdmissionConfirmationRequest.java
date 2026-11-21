package com.hostelhub.dto;

public record AdmissionConfirmationRequest(
    Boolean depositPaid,
    String notes
) {}
