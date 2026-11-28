package com.hostelhub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "owner_application_photos")
public class OwnerApplicationPhoto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private OwnerApplication application;
    @Column(nullable = false, unique = true, length = 80)
    private String storageName;
    @Column(nullable = false, length = 120)
    private String originalName;
    @Column(nullable = false, length = 80)
    private String contentType;
    @Column(name = "document_type", nullable = false, length = 30)
    private String documentType = "ROOM_PHOTO";
    @Column(nullable = false)
    private long sizeBytes;
    @Column(nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public OwnerApplication getApplication() { return application; }
    public void setApplication(OwnerApplication application) { this.application = application; }
    public String getStorageName() { return storageName; }
    public void setStorageName(String storageName) { this.storageName = storageName; }
    public String getOriginalName() { return originalName; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }
    public long getSizeBytes() { return sizeBytes; }
    public void setSizeBytes(long sizeBytes) { this.sizeBytes = sizeBytes; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
}
