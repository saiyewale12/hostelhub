package com.hostelhub.dto;

public class RoomApprovalDecisionDTO {

    private String reason;

    public RoomApprovalDecisionDTO() {}

    public RoomApprovalDecisionDTO(String reason) {
        this.reason = reason;
    }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
