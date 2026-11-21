package com.hostelhub.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "room_allocations")
public class RoomAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Enumerated(EnumType.STRING)
    @Column(name = "allocation_type", length = 20, nullable = false)
    private AllocationType allocationType = AllocationType.BED;

    @Column(name = "bed_number")
    private Integer bedNumber;

    @Column(name = "occupant_name", nullable = false)
    private String occupantName;

    @Column(name = "occupant_email")
    private String occupantEmail;

    @Column(name = "occupant_phone")
    private String occupantPhone;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "check_in_date")
    private LocalDate checkInDate;

    @Column(name = "check_out_date")
    private LocalDate checkOutDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AllocationStatus status = AllocationStatus.ACTIVE;

    @Column(name = "agreed_rent_amount", precision = 12, scale = 2)
    private BigDecimal agreedRentAmount = BigDecimal.ZERO;

    @Column(name = "agreed_deposit_amount", precision = 12, scale = 2)
    private BigDecimal agreedDepositAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "agreed_deposit_basis", length = 20)
    private DepositBasis agreedDepositBasis = DepositBasis.PER_BED;

    @Column(length = 10)
    private String currency = "INR";

    @Column(name = "deposit_paid", nullable = false)
    private Boolean depositPaid = false;

    @Column(name = "passport_photo_url", length = 500)
    private String passportPhotoUrl;

    @Column(name = "aadhar_card_url", length = 500)
    private String aadharCardUrl;

    @Column(name = "aadhar_number", length = 50)
    private String aadharNumber;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public RoomAllocation() {
    }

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

    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }

    public AllocationType getAllocationType() { return allocationType; }
    public void setAllocationType(AllocationType allocationType) { this.allocationType = allocationType; }

    public Integer getBedNumber() { return bedNumber; }
    public void setBedNumber(Integer bedNumber) { this.bedNumber = bedNumber; }

    public String getOccupantName() { return occupantName; }
    public void setOccupantName(String occupantName) { this.occupantName = occupantName; }

    public String getOccupantEmail() { return occupantEmail; }
    public void setOccupantEmail(String occupantEmail) { this.occupantEmail = occupantEmail; }

    public String getOccupantPhone() { return occupantPhone; }
    public void setOccupantPhone(String occupantPhone) { this.occupantPhone = occupantPhone; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public LocalDate getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; }

    public LocalDate getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(LocalDate checkOutDate) { this.checkOutDate = checkOutDate; }

    public AllocationStatus getStatus() { return status; }
    public void setStatus(AllocationStatus status) { this.status = status; }

    public BigDecimal getAgreedRentAmount() { return agreedRentAmount; }
    public void setAgreedRentAmount(BigDecimal agreedRentAmount) { this.agreedRentAmount = agreedRentAmount; }

    public BigDecimal getAgreedDepositAmount() { return agreedDepositAmount; }
    public void setAgreedDepositAmount(BigDecimal agreedDepositAmount) { this.agreedDepositAmount = agreedDepositAmount; }

    public DepositBasis getAgreedDepositBasis() { return agreedDepositBasis; }
    public void setAgreedDepositBasis(DepositBasis agreedDepositBasis) { this.agreedDepositBasis = agreedDepositBasis; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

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

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
