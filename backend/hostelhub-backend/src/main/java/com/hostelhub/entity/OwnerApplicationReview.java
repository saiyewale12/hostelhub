package com.hostelhub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "owner_application_history")
public class OwnerApplicationReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private OwnerApplication application;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "actor_id", nullable = false)
    private User actor;
    @Column(nullable = false, length = 40)
    private String action;
    @Column(nullable = false, length = 2000)
    private String message;
    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public OwnerApplicationReview() { }
    public OwnerApplicationReview(User actor, String action, String message) {
        this.actor = actor;
        this.action = action;
        this.message = message;
    }
    public Long getId() { return id; }
    public OwnerApplication getApplication() { return application; }
    public void setApplication(OwnerApplication application) { this.application = application; }
    public User getActor() { return actor; }
    public String getAction() { return action; }
    public String getMessage() { return message; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
