package com.hostelhub.entity;

public enum EnquiryStatus {
    NEW,
    IN_DISCUSSION,
    UNDER_DISCUSSION,
    TERMS_PROPOSED,
    AWAITING_STUDENT_ACCEPTANCE,
    ACCEPTED,
    AWAITING_OWNER_CONFIRMATION,
    FINALIZED,
    ADMISSION_CONFIRMED,
    REJECTED,
    CLOSED,
    WITHDRAWN;

    public boolean isActive() {
        return this != ADMISSION_CONFIRMED && this != FINALIZED && this != REJECTED && this != CLOSED && this != WITHDRAWN;
    }
}
