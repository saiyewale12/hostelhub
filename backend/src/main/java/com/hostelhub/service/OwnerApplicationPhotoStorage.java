package com.hostelhub.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Component
public class OwnerApplicationPhotoStorage {
    private final Path root;
    private static final long MAX_ROOM_PHOTO_BYTES = 10L * 1024 * 1024;
    private static final long MAX_LEGAL_DOCUMENT_BYTES = 5L * 1024 * 1024;

    public OwnerApplicationPhotoStorage(@Value("${hostelhub.uploads.location:./uploads}") String location) {
        this.root = Path.of(location).toAbsolutePath().normalize().resolve("owner-applications").normalize();
        if (!root.startsWith(Path.of(location).toAbsolutePath().normalize())) {
            throw new IllegalArgumentException("Upload directory must be a child of the configured storage location.");
        }
    }

    public StoredPhoto store(MultipartFile file) {
        return store(file, false);
    }

    public StoredPhoto store(MultipartFile file, boolean isLegalDocument) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(isLegalDocument ? "Choose a legal document file to upload." : "Choose an image to upload.");
        }
        long maxBytes = isLegalDocument ? MAX_LEGAL_DOCUMENT_BYTES : MAX_ROOM_PHOTO_BYTES;
        if (file.getSize() > maxBytes) {
            throw new IllegalArgumentException(isLegalDocument
                    ? "Each legal document must be 5 MB or smaller."
                    : "Each room photo must be 10 MB or smaller.");
        }
        try {
            byte[] bytes = file.getBytes();
            String contentType = detectContentType(bytes, file.getContentType(), isLegalDocument);
            String extension = switch (contentType) {
                case "image/jpeg" -> ".jpg";
                case "image/png" -> ".png";
                case "image/webp" -> ".webp";
                case "application/pdf" -> ".pdf";
                default -> throw new IllegalArgumentException(isLegalDocument
                        ? "Only PDF, JPEG, PNG, and WebP files are accepted for legal documents."
                        : "Only JPEG, PNG, and WebP images are accepted.");
            };
            String storageName = UUID.randomUUID() + extension;
            Path destination = root.resolve(storageName).normalize();
            if (!destination.startsWith(root)) throw new IllegalArgumentException("Invalid storage path.");
            Files.createDirectories(root);
            Files.write(destination, bytes);
            String fallbackName = isLegalDocument ? "legal-document" : "room-photo";
            String originalName = file.getOriginalFilename() == null ? fallbackName : Path.of(file.getOriginalFilename()).getFileName().toString();
            if (originalName.length() > 120) originalName = originalName.substring(originalName.length() - 120);
            return new StoredPhoto(storageName, originalName, contentType, bytes.length);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store the uploaded file.", ex);
        }
    }

    public Path resolve(String storageName) {
        Path path = root.resolve(storageName).normalize();
        if (!path.startsWith(root)) throw new IllegalArgumentException("Invalid storage path.");
        return path;
    }

    public void delete(String storageName) {
        try { Files.deleteIfExists(resolve(storageName)); }
        catch (IOException ex) { throw new IllegalStateException("Could not delete the stored file.", ex); }
    }

    private String detectContentType(byte[] bytes, String declaredContentType, boolean allowPdf) {
        if (bytes.length >= 3 && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (bytes.length >= 8 && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47 && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) return "image/png";
        if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F' && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') return "image/webp";
        if (allowPdf && ((bytes.length >= 5 && bytes[0] == '%' && bytes[1] == 'P' && bytes[2] == 'D' && bytes[3] == 'F' && bytes[4] == '-')
                || "application/pdf".equalsIgnoreCase(declaredContentType))) {
            return "application/pdf";
        }
        throw new IllegalArgumentException(allowPdf
                ? "The uploaded legal document must be a valid PDF, JPEG, PNG, or WebP file."
                : "The uploaded file is not a supported JPEG, PNG, or WebP image.");
    }

    public record StoredPhoto(String storageName, String originalName, String contentType, long sizeBytes) { }
}
