package com.hostelhub.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "enquiries")
public class Enquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_number", nullable = false, unique = true, length = 50)
    private String referenceNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "hostel_id", nullable = false)
    private Hostel hostel;

    @Column(name = "requested_beds", nullable = false)
    private Integer requestedBeds = 1;

    @Column(name = "preferred_move_in_date", nullable = false)
    private LocalDate preferredMoveInDate;

    @Column(columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private EnquiryStatus status = EnquiryStatus.NEW;

    @Column(name = "listed_rent_amount", precision = 12, scale = 2, nullable = false)
    private BigDecimal listedRentAmount = BigDecimal.ZERO;

    @Column(name = "listed_deposit_amount", precision = 12, scale = 2, nullable = false)
    private BigDecimal listedDepositAmount = BigDecimal.ZERO;

    @Column(name = "proposed_rent_amount", precision = 12, scale = 2)
    private BigDecimal proposedRentAmount;

    @Column(name = "proposed_deposit_amount", precision = 12, scale = 2)
    private BigDecimal proposedDepositAmount;

    @Column(name = "final_agreed_rent", precision = 12, scale = 2)
    private BigDecimal finalAgreedRent;

    @Column(name = "final_agreed_deposit", precision = 12, scale = 2)
    private BigDecimal finalAgreedDeposit;

    @Column(name = "passport_photo_url", length = 500)
    private String passportPhotoUrl;

    @Column(name = "aadhar_card_url", length = 500)
    private String aadharCardUrl;

    @Column(name = "aadhar_number", length = 50)
    private String aadharNumber;

    @Column(name = "documents_submitted_at")
    private LocalDateTime documentsSubmittedAt;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocation_id")
    private RoomAllocation allocation;

    @OneToMany(mappedBy = "enquiry", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt ASC")
    private List<EnquiryMessage> messages = new ArrayList<>();

    @OneToMany(mappedBy = "enquiry", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("version DESC")
    private List<RentalProposal> proposals = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Enquiry() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getReferenceNumber() { return referenceNumber; }
    public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }

    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }

    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }

    public Hostel getHostel() { return hostel; }
    public void setHostel(Hostel hostel) { this.hostel = hostel; }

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

    public RoomAllocation getAllocation() { return allocation; }
    public void setAllocation(RoomAllocation allocation) { this.allocation = allocation; }

    public List<EnquiryMessage> getMessages() { return messages; }
    public void setMessages(List<EnquiryMessage> messages) { this.messages = messages; }

    public List<RentalProposal> getProposals() { return proposals; }
    public void setProposals(List<RentalProposal> proposals) { this.proposals = proposals; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
