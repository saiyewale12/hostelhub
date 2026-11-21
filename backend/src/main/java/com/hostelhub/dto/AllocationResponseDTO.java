package com.hostelhub.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class AllocationResponseDTO {

    private Long id;
    private Long roomId;
    private String roomNumber;
    private Integer roomFloor;
    private Integer roomCapacity;
    private String occupancyType;
    private String roomAmenities;
    private String roomImageUrl;

    private Long hostelId;
    private String hostelName;
    private String hostelAddress;

    private String ownerName;
    private String ownerPhone;
    private String ownerEmail;

    private String allocationType;
    private Integer bedNumber;
    private String occupantName;
    private String occupantEmail;
    private String occupantPhone;
    private Long userId;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private String status;
    private BigDecimal agreedRentAmount;
    private BigDecimal agreedDepositAmount;
    private String agreedDepositBasis;
    private String currency;
    private Boolean depositPaid;
    private String notes;

    private String passportPhotoUrl;
    private String aadharCardUrl;
    private String aadharNumber;

    private LocalDateTime createdAt;

    public AllocationResponseDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getRoomFloor() { return roomFloor; }
    public void setRoomFloor(Integer roomFloor) { this.roomFloor = roomFloor; }

    public Integer getRoomCapacity() { return roomCapacity; }
    public void setRoomCapacity(Integer roomCapacity) { this.roomCapacity = roomCapacity; }

    public String getOccupancyType() { return occupancyType; }
    public void setOccupancyType(String occupancyType) { this.occupancyType = occupancyType; }

    public String getRoomAmenities() { return roomAmenities; }
    public void setRoomAmenities(String roomAmenities) { this.roomAmenities = roomAmenities; }

    public String getRoomImageUrl() { return roomImageUrl; }
    public void setRoomImageUrl(String roomImageUrl) { this.roomImageUrl = roomImageUrl; }

    public Long getHostelId() { return hostelId; }
    public void setHostelId(Long hostelId) { this.hostelId = hostelId; }

    public String getHostelName() { return hostelName; }
    public void setHostelName(String hostelName) { this.hostelName = hostelName; }

    public String getHostelAddress() { return hostelAddress; }
    public void setHostelAddress(String hostelAddress) { this.hostelAddress = hostelAddress; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getOwnerPhone() { return ownerPhone; }
    public void setOwnerPhone(String ownerPhone) { this.ownerPhone = ownerPhone; }

    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }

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

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public LocalDate getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; }

    public LocalDate getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(LocalDate checkOutDate) { this.checkOutDate = checkOutDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public BigDecimal getAgreedRentAmount() { return agreedRentAmount; }
    public void setAgreedRentAmount(BigDecimal agreedRentAmount) { this.agreedRentAmount = agreedRentAmount; }

    public BigDecimal getAgreedDepositAmount() { return agreedDepositAmount; }
    public void setAgreedDepositAmount(BigDecimal agreedDepositAmount) { this.agreedDepositAmount = agreedDepositAmount; }

    public String getAgreedDepositBasis() { return agreedDepositBasis; }
    public void setAgreedDepositBasis(String agreedDepositBasis) { this.agreedDepositBasis = agreedDepositBasis; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public Boolean getDepositPaid() { return depositPaid; }
    public void setDepositPaid(Boolean depositPaid) { this.depositPaid = depositPaid; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getPassportPhotoUrl() { return passportPhotoUrl; }
    public void setPassportPhotoUrl(String passportPhotoUrl) { this.passportPhotoUrl = passportPhotoUrl; }

    public String getAadharCardUrl() { return aadharCardUrl; }
    public void setAadharCardUrl(String aadharCardUrl) { this.aadharCardUrl = aadharCardUrl; }

    public String getAadharNumber() { return aadharNumber; }
    public void setAadharNumber(String aadharNumber) { this.aadharNumber = aadharNumber; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
