package com.hostelhub.dto;

import com.hostelhub.entity.EnquiryStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class EnquiryResponseDTO {
    private Long id;
    private String referenceNumber;

    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String studentPhone;

    private Long hostelId;
    private String hostelName;
    private String hostelAddress;

    private Long roomId;
    private String roomNumber;
    private Integer roomFloor;
    private Integer roomCapacity;
    private Integer roomOccupiedBeds;
    private Integer roomAvailableVacancies;
    private String occupancyType;

    private Integer requestedBeds;
    private LocalDate preferredMoveInDate;
    private String message;
    private EnquiryStatus status;

    private BigDecimal listedRentAmount;
    private BigDecimal listedDepositAmount;
    private BigDecimal proposedRentAmount;
    private BigDecimal proposedDepositAmount;
    private BigDecimal finalAgreedRent;
    private BigDecimal finalAgreedDeposit;

    private String passportPhotoUrl;
    private String aadharCardUrl;
    private String aadharNumber;
    private LocalDateTime documentsSubmittedAt;

    private Long allocationId;
    private String lastMessagePreview;
    private LocalDateTime lastActivityAt;

    private List<RentalProposalResponseDTO> proposals;
    private List<EnquiryMessageDTO> messages;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public EnquiryResponseDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getReferenceNumber() { return referenceNumber; }
    public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentEmail() { return studentEmail; }
    public void setStudentEmail(String studentEmail) { this.studentEmail = studentEmail; }

    public String getStudentPhone() { return studentPhone; }
    public void setStudentPhone(String studentPhone) { this.studentPhone = studentPhone; }

    public Long getHostelId() { return hostelId; }
    public void setHostelId(Long hostelId) { this.hostelId = hostelId; }

    public String getHostelName() { return hostelName; }
    public void setHostelName(String hostelName) { this.hostelName = hostelName; }

    public String getHostelAddress() { return hostelAddress; }
    public void setHostelAddress(String hostelAddress) { this.hostelAddress = hostelAddress; }

    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getRoomFloor() { return roomFloor; }
    public void setRoomFloor(Integer roomFloor) { this.roomFloor = roomFloor; }

    public Integer getRoomCapacity() { return roomCapacity; }
    public void setRoomCapacity(Integer roomCapacity) { this.roomCapacity = roomCapacity; }

    public Integer getRoomOccupiedBeds() { return roomOccupiedBeds; }
    public void setRoomOccupiedBeds(Integer roomOccupiedBeds) { this.roomOccupiedBeds = roomOccupiedBeds; }

    public Integer getRoomAvailableVacancies() { return roomAvailableVacancies; }
    public void setRoomAvailableVacancies(Integer roomAvailableVacancies) { this.roomAvailableVacancies = roomAvailableVacancies; }

    public String getOccupancyType() { return occupancyType; }
    public void setOccupancyType(String occupancyType) { this.occupancyType = occupancyType; }

    public Integer getRequestedBeds() { return requestedBeds; }
    public void setRequestedBeds(Integer requestedBeds) { this.requestedBeds = requestedBeds; }

    public LocalDate getPreferredMoveInDate() { return preferredMoveInDate; }
    public void setPreferredMoveInDate(LocalDate preferredMoveInDate) { this.preferredMoveInDate = preferredMoveInDate; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public EnquiryStatus getStatus() { return status; }
    public void setStatus(EnquiryStatus status) { this.status = status; }

    public BigDecimal getListedRentAmount() { return listedRentAmount; }
    public void setListedRentAmount(BigDecimal listedRentAmount) { this.listedRentAmount = listedRentAmount; }

    public BigDecimal getListedDepositAmount() { return listedDepositAmount; }
    public void setListedDepositAmount(BigDecimal listedDepositAmount) { this.listedDepositAmount = listedDepositAmount; }

    public BigDecimal getProposedRentAmount() { return proposedRentAmount; }
    public void setProposedRentAmount(BigDecimal proposedRentAmount) { this.proposedRentAmount = proposedRentAmount; }

    public BigDecimal getProposedDepositAmount() { return proposedDepositAmount; }
    public void setProposedDepositAmount(BigDecimal proposedDepositAmount) { this.proposedDepositAmount = proposedDepositAmount; }

    public BigDecimal getFinalAgreedRent() { return finalAgreedRent; }
    public void setFinalAgreedRent(BigDecimal finalAgreedRent) { this.finalAgreedRent = finalAgreedRent; }

    public BigDecimal getFinalAgreedDeposit() { return finalAgreedDeposit; }
    public void setFinalAgreedDeposit(BigDecimal finalAgreedDeposit) { this.finalAgreedDeposit = finalAgreedDeposit; }

    public String getPassportPhotoUrl() { return passportPhotoUrl; }
    public void setPassportPhotoUrl(String passportPhotoUrl) { this.passportPhotoUrl = passportPhotoUrl; }

    public String getAadharCardUrl() { return aadharCardUrl; }
    public void setAadharCardUrl(String aadharCardUrl) { this.aadharCardUrl = aadharCardUrl; }

    public String getAadharNumber() { return aadharNumber; }
    public void setAadharNumber(String aadharNumber) { this.aadharNumber = aadharNumber; }

    public LocalDateTime getDocumentsSubmittedAt() { return documentsSubmittedAt; }
    public void setDocumentsSubmittedAt(LocalDateTime documentsSubmittedAt) { this.documentsSubmittedAt = documentsSubmittedAt; }

    public Long getAllocationId() { return allocationId; }
    public void setAllocationId(Long allocationId) { this.allocationId = allocationId; }

    public String getLastMessagePreview() { return lastMessagePreview; }
    public void setLastMessagePreview(String lastMessagePreview) { this.lastMessagePreview = lastMessagePreview; }

    public LocalDateTime getLastActivityAt() { return lastActivityAt; }
    public void setLastActivityAt(LocalDateTime lastActivityAt) { this.lastActivityAt = lastActivityAt; }

    public List<RentalProposalResponseDTO> getProposals() { return proposals; }
    public void setProposals(List<RentalProposalResponseDTO> proposals) { this.proposals = proposals; }

    public List<EnquiryMessageDTO> getMessages() { return messages; }
    public void setMessages(List<EnquiryMessageDTO> messages) { this.messages = messages; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
