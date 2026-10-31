package com.hostelhub.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "rental_proposals")
public class RentalProposal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enquiry_id", nullable = false)
    private Enquiry enquiry;

    @Column(nullable = false)
    private Integer version = 1;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "proposed_by_user_id", nullable = false)
    private User proposedByUser;

    @Column(name = "monthly_rent", precision = 12, scale = 2, nullable = false)
    private BigDecimal monthlyRent = BigDecimal.ZERO;

    @Column(name = "security_deposit", precision = 12, scale = 2, nullable = false)
    private BigDecimal securityDeposit = BigDecimal.ZERO;

    @Column(name = "additional_recurring_charges", precision = 12, scale = 2)
    private BigDecimal additionalRecurringCharges = BigDecimal.ZERO;

    @Column(name = "one_time_charges", precision = 12, scale = 2)
    private BigDecimal oneTimeCharges = BigDecimal.ZERO;

    @Column(name = "discount_amount", precision = 12, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(length = 10)
    private String currency = "INR";

    @Column(name = "proposed_move_in_date", nullable = false)
    private LocalDate proposedMoveInDate;

    @Column(name = "requested_beds", nullable = false)
    private Integer requestedBeds = 1;

    @Column(name = "terms_and_conditions", columnDefinition = "TEXT")
    private String termsAndConditions;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ProposalStatus status = ProposalStatus.PENDING;

    @Column(name = "student_notes", columnDefinition = "TEXT")
    private String studentNotes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public RentalProposal() {}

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

    public Enquiry getEnquiry() { return enquiry; }
    public void setEnquiry(Enquiry enquiry) { this.enquiry = enquiry; }

    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }

    public User getProposedByUser() { return proposedByUser; }
    public void setProposedByUser(User proposedByUser) { this.proposedByUser = proposedByUser; }

    public BigDecimal getMonthlyRent() { return monthlyRent; }
    public void setMonthlyRent(BigDecimal monthlyRent) { this.monthlyRent = monthlyRent; }

    public BigDecimal getSecurityDeposit() { return securityDeposit; }
    public void setSecurityDeposit(BigDecimal securityDeposit) { this.securityDeposit = securityDeposit; }

    public BigDecimal getAdditionalRecurringCharges() { return additionalRecurringCharges; }
    public void setAdditionalRecurringCharges(BigDecimal additionalRecurringCharges) { this.additionalRecurringCharges = additionalRecurringCharges; }

    public BigDecimal getOneTimeCharges() { return oneTimeCharges; }
    public void setOneTimeCharges(BigDecimal oneTimeCharges) { this.oneTimeCharges = oneTimeCharges; }

    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public LocalDate getProposedMoveInDate() { return proposedMoveInDate; }
    public void setProposedMoveInDate(LocalDate proposedMoveInDate) { this.proposedMoveInDate = proposedMoveInDate; }

    public Integer getRequestedBeds() { return requestedBeds; }
    public void setRequestedBeds(Integer requestedBeds) { this.requestedBeds = requestedBeds; }

    public String getTermsAndConditions() { return termsAndConditions; }
    public void setTermsAndConditions(String termsAndConditions) { this.termsAndConditions = termsAndConditions; }

    public ProposalStatus getStatus() { return status; }
    public void setStatus(ProposalStatus status) { this.status = status; }

    public String getStudentNotes() { return studentNotes; }
    public void setStudentNotes(String studentNotes) { this.studentNotes = studentNotes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
