package com.hostelhub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "owner_applications")
public class OwnerApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private OwnerApplicationStatus status = OwnerApplicationStatus.DRAFT;

    @Column(nullable = false, length = 120)
    private String personalName;
    @Column(nullable = false, length = 180)
    private String personalEmail;
    @Column(nullable = false, length = 30)
    private String personalPhone;

    @Column(nullable = false, length = 180)
    private String legalName;
    @Column(nullable = false, length = 10)
    private String panNumber;
    @Column(length = 40)
    private String businessRegistrationNumber;
    @Column(length = 15)
    private String gstNumber;

    @Column(nullable = false, length = 150)
    private String propertyName;
    @Column(nullable = false, length = 240)
    private String addressLine;
    @Column(length = 160)
    private String locality;
    @Column(nullable = false, length = 100)
    private String city;
    @Column(nullable = false, length = 100)
    private String state;
    @Column(nullable = false, length = 6)
    private String pinCode;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    @Column(nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();
    private LocalDateTime submittedAt;
    private LocalDateTime decidedAt;

    @Column(name = "requested_fields", columnDefinition = "TEXT")
    private String requestedFields;

    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("uploadedAt ASC")
    private List<OwnerApplicationPhoto> photos = new ArrayList<>();

    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt ASC")
    private List<OwnerApplicationReview> history = new ArrayList<>();

    @PreUpdate
    public void touch() { updatedAt = LocalDateTime.now(); }

    public void addPhoto(OwnerApplicationPhoto photo) { photos.add(photo); photo.setApplication(this); }
    public void removePhoto(OwnerApplicationPhoto photo) { photos.remove(photo); photo.setApplication(null); }
    public void addReview(OwnerApplicationReview review) { history.add(review); review.setApplication(this); }

    public Long getId() { return id; }
    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }
    public OwnerApplicationStatus getStatus() { return status; }
    public void setStatus(OwnerApplicationStatus status) { this.status = status; }
    public String getPersonalName() { return personalName; }
    public void setPersonalName(String personalName) { this.personalName = personalName; }
    public String getPersonalEmail() { return personalEmail; }
    public void setPersonalEmail(String personalEmail) { this.personalEmail = personalEmail; }
    public String getPersonalPhone() { return personalPhone; }
    public void setPersonalPhone(String personalPhone) { this.personalPhone = personalPhone; }
    public String getLegalName() { return legalName; }
    public void setLegalName(String legalName) { this.legalName = legalName; }
    public String getPanNumber() { return panNumber; }
    public void setPanNumber(String panNumber) { this.panNumber = panNumber; }
    public String getBusinessRegistrationNumber() { return businessRegistrationNumber; }
    public void setBusinessRegistrationNumber(String businessRegistrationNumber) { this.businessRegistrationNumber = businessRegistrationNumber; }
    public String getGstNumber() { return gstNumber; }
    public void setGstNumber(String gstNumber) { this.gstNumber = gstNumber; }
    public String getPropertyName() { return propertyName; }
    public void setPropertyName(String propertyName) { this.propertyName = propertyName; }
    public String getAddressLine() { return addressLine; }
    public void setAddressLine(String addressLine) { this.addressLine = addressLine; }
    public String getLocality() { return locality; }
    public void setLocality(String locality) { this.locality = locality; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getPinCode() { return pinCode; }
    public void setPinCode(String pinCode) { this.pinCode = pinCode; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
    public LocalDateTime getDecidedAt() { return decidedAt; }
    public void setDecidedAt(LocalDateTime decidedAt) { this.decidedAt = decidedAt; }
    public String getRequestedFields() { return requestedFields; }
    public void setRequestedFields(String requestedFields) { this.requestedFields = requestedFields; }
    public List<OwnerApplicationPhoto> getPhotos() { return photos; }
    public List<OwnerApplicationReview> getHistory() { return history; }
}
