package com.hostelhub.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "rooms",
        uniqueConstraints = @UniqueConstraint(columnNames = {"room_number", "hostel_id"}))
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "room_number", nullable = false)
    private String roomNumber;

    @Column(nullable = false)
    private Integer floor;

    @Column(nullable = false)
    private Integer capacity;

    @Column(name = "occupied_beds", nullable = false)
    private Integer occupiedBeds = 0;

    @Column(name = "maintenance_beds")
    private Integer maintenanceBeds = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoomStatus status = RoomStatus.AVAILABLE;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "hostel_id", nullable = false)
    private Hostel hostel;

    @Enumerated(EnumType.STRING)
    @Column(name = "occupancy_type", length = 10)
    private OccupancyType occupancyType = OccupancyType.P2;

    @Column(name = "rent_amount", precision = 12, scale = 2)
    private BigDecimal rentAmount = BigDecimal.ZERO;

    @Column(name = "deposit_amount", precision = 12, scale = 2)
    private BigDecimal depositAmount = BigDecimal.ZERO;

    @Column(length = 10)
    private String currency = "INR";

    @Enumerated(EnumType.STRING)
    @Column(name = "deposit_basis", length = 20)
    private DepositBasis depositBasis = DepositBasis.PER_BED;

    @Column(columnDefinition = "TEXT")
    private String amenities;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status", length = 30)
    private RoomApprovalStatus approvalStatus = RoomApprovalStatus.APPROVED;

    @Enumerated(EnumType.STRING)
    @Column(name = "publication_status", length = 30)
    private RoomPublicationStatus publicationStatus = RoomPublicationStatus.PUBLISHED;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "room_type_name", length = 100)
    private String roomTypeName;

    public Room() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public Integer getOccupiedBeds() {
        return occupiedBeds;
    }

    public void setOccupiedBeds(Integer occupiedBeds) {
        this.occupiedBeds = occupiedBeds;
    }

    public RoomStatus getStatus() {
        return status;
    }

    public void setStatus(RoomStatus status) {
        this.status = status;
    }

    public Hostel getHostel() {
        return hostel;
    }

    public void setHostel(Hostel hostel) {
        this.hostel = hostel;
    }

    public OccupancyType getOccupancyType() {
        return occupancyType;
    }

    public void setOccupancyType(OccupancyType occupancyType) {
        this.occupancyType = occupancyType;
    }

    public BigDecimal getRentAmount() {
        return rentAmount;
    }

    public void setRentAmount(BigDecimal rentAmount) {
        this.rentAmount = rentAmount;
    }

    public BigDecimal getDepositAmount() {
        return depositAmount;
    }

    public void setDepositAmount(BigDecimal depositAmount) {
        this.depositAmount = depositAmount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public DepositBasis getDepositBasis() {
        return depositBasis;
    }

    public void setDepositBasis(DepositBasis depositBasis) {
        this.depositBasis = depositBasis;
    }

    public String getAmenities() {
        return amenities;
    }

    public void setAmenities(String amenities) {
        this.amenities = amenities;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public RoomApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(RoomApprovalStatus approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public RoomPublicationStatus getPublicationStatus() {
        return publicationStatus;
    }

    public void setPublicationStatus(RoomPublicationStatus publicationStatus) {
        this.publicationStatus = publicationStatus;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public String getRoomTypeName() {
        return roomTypeName;
    }

    public void setRoomTypeName(String roomTypeName) {
        this.roomTypeName = roomTypeName;
    }

    public Integer getMaintenanceBeds() {
        return maintenanceBeds != null ? maintenanceBeds : 0;
    }

    public void setMaintenanceBeds(Integer maintenanceBeds) {
        this.maintenanceBeds = maintenanceBeds != null ? maintenanceBeds : 0;
    }

    public Integer getAvailableVacancies() {
        int cap = capacity != null ? capacity : 0;
        int occ = occupiedBeds != null ? occupiedBeds : 0;
        int mnt = maintenanceBeds != null ? maintenanceBeds : 0;
        return Math.max(0, cap - occ - mnt);
    }
}