package com.hostelhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public class AllocationRequestDTO {

    @NotNull(message = "Room ID is required")
    private Long roomId;

    private String allocationType = "BED"; // "WHOLE_ROOM" or "BED"

    private Integer bedNumber;

    @NotBlank(message = "Occupant name is required")
    private String occupantName;

    private String occupantEmail;

    private String occupantPhone;

    private LocalDate checkInDate;

    private LocalDate checkOutDate;

    private BigDecimal agreedRentAmount;

    private BigDecimal agreedDepositAmount;

    private String agreedDepositBasis;

    private Boolean depositPaid = false;

    private String passportPhotoUrl;

    private String aadharCardUrl;

    private String aadharNumber;

    private String notes;

    public AllocationRequestDTO() {}

    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }

    public String getAllocationType() { return allocationType; }
    public void setAllocationType(String allocationType) { this.allocationType = allocationType; }

    public Integer getBedNumber() { return bedNumber; }
    public void setBedNumber(Integer bedNumber) { this.bedNumber = bedNumber; }

    public String getOccupantName() { return occupantName; }
    public void setOccupantName(String occupantName) { this.occupantName = occupantName; }

    public String getOccupantEmail() { return occupantEmail; }
    public void setOccupantEmail(String occupantEmail) { this.occupantEmail = occupantEmail; }

    public String getOccupantPhone() { return occupantPhone; }
    public void setOccupantPhone(String occupantPhone) { this.occupantPhone = occupantPhone; }

    public LocalDate getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; }

    public LocalDate getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(LocalDate checkOutDate) { this.checkOutDate = checkOutDate; }

    public BigDecimal getAgreedRentAmount() { return agreedRentAmount; }
    public void setAgreedRentAmount(BigDecimal agreedRentAmount) { this.agreedRentAmount = agreedRentAmount; }

    public BigDecimal getAgreedDepositAmount() { return agreedDepositAmount; }
    public void setAgreedDepositAmount(BigDecimal agreedDepositAmount) { this.agreedDepositAmount = agreedDepositAmount; }

    public String getAgreedDepositBasis() { return agreedDepositBasis; }
    public void setAgreedDepositBasis(String agreedDepositBasis) { this.agreedDepositBasis = agreedDepositBasis; }

    public Boolean getDepositPaid() { return depositPaid; }
    public void setDepositPaid(Boolean depositPaid) { this.depositPaid = depositPaid; }

    public String getPassportPhotoUrl() { return passportPhotoUrl; }
    public void setPassportPhotoUrl(String passportPhotoUrl) { this.passportPhotoUrl = passportPhotoUrl; }

    public String getAadharCardUrl() { return aadharCardUrl; }
    public void setAadharCardUrl(String aadharCardUrl) { this.aadharCardUrl = aadharCardUrl; }

    public String getAadharNumber() { return aadharNumber; }
    public void setAadharNumber(String aadharNumber) { this.aadharNumber = aadharNumber; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
