package com.hostelhub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "room_capacity_adjustments")
public class RoomCapacityAdjustment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "adjusted_by_user_id", nullable = false)
    private User adjustedByUser;

    @Column(name = "previous_capacity", nullable = false)
    private Integer previousCapacity;

    @Column(name = "new_capacity", nullable = false)
    private Integer newCapacity;

    @Column(name = "previous_maintenance_beds")
    private Integer previousMaintenanceBeds = 0;

    @Column(name = "new_maintenance_beds")
    private Integer newMaintenanceBeds = 0;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public RoomCapacityAdjustment() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }

    public User getAdjustedByUser() { return adjustedByUser; }
    public void setAdjustedByUser(User adjustedByUser) { this.adjustedByUser = adjustedByUser; }

    public Integer getPreviousCapacity() { return previousCapacity; }
    public void setPreviousCapacity(Integer previousCapacity) { this.previousCapacity = previousCapacity; }

    public Integer getNewCapacity() { return newCapacity; }
    public void setNewCapacity(Integer newCapacity) { this.newCapacity = newCapacity; }

    public Integer getPreviousMaintenanceBeds() { return previousMaintenanceBeds; }
    public void setPreviousMaintenanceBeds(Integer previousMaintenanceBeds) { this.previousMaintenanceBeds = previousMaintenanceBeds; }

    public Integer getNewMaintenanceBeds() { return newMaintenanceBeds; }
    public void setNewMaintenanceBeds(Integer newMaintenanceBeds) { this.newMaintenanceBeds = newMaintenanceBeds; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
