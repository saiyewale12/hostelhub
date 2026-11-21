package com.hostelhub.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Component
public class DocumentStorage {

    private final Path root;
    private static final long MAX_BYTES = 10L * 1024 * 1024; // 10 MB

    public DocumentStorage(@Value("${hostelhub.uploads.location:./uploads}") String location) {
        this.root = Path.of(location).toAbsolutePath().normalize().resolve("documents").normalize();
        if (!root.startsWith(Path.of(location).toAbsolutePath().normalize())) {
            throw new IllegalArgumentException("Upload directory must be a child of the configured storage location.");
        }
    }

    public StoredDocument store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Choose a document or image to upload.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("Document must be 10 MB or smaller.");
        }
        try {
            byte[] bytes = file.getBytes();
            String contentType = detectContentType(bytes, file.getContentType());
            String extension = switch (contentType) {
                case "image/jpeg" -> ".jpg";
                case "image/png" -> ".png";
                case "image/webp" -> ".webp";
                case "application/pdf" -> ".pdf";
                default -> throw new IllegalArgumentException("Only JPEG, PNG, WebP images, and PDF documents are accepted.");
            };
            String storageName = UUID.randomUUID() + extension;
            Path destination = root.resolve(storageName).normalize();
            if (!destination.startsWith(root)) {
                throw new IllegalArgumentException("Invalid storage path.");
            }
            Files.createDirectories(root);
            Files.write(destination, bytes);

            String originalName = file.getOriginalFilename() == null
                    ? "document"
                    : Path.of(file.getOriginalFilename()).getFileName().toString();
            if (originalName.length() > 120) {
                originalName = originalName.substring(originalName.length() - 120);
            }
            return new StoredDocument(storageName, originalName, contentType, bytes.length);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store verification document.", ex);
        }
    }

    public Path resolve(String storageName) {
        Path path = root.resolve(storageName).normalize();
        if (!path.startsWith(root)) {
            throw new IllegalArgumentException("Invalid storage path.");
        }
        return path;
    }

    public void delete(String storageName) {
        try {
            Files.deleteIfExists(resolve(storageName));
        } catch (IOException ex) {
            throw new IllegalStateException("Could not delete stored document.", ex);
        }
    }

    public String detectContentType(byte[] bytes, String declaredContentType) {
        // JPEG magic: FF D8 FF
        if (bytes.length >= 3 && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        // PNG magic: 89 50 4E 47 0D 0A 1A 0A
        if (bytes.length >= 8 && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
                && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) {
            return "image/png";
        }
        // WebP magic: RIFF ... WEBP
        if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "image/webp";
        }
        // PDF magic: %PDF- (25 50 44 46 2D)
        if (bytes.length >= 5 && bytes[0] == '%' && bytes[1] == 'P' && bytes[2] == 'D' && bytes[3] == 'F' && bytes[4] == '-') {
            return "application/pdf";
        }
        if ("application/pdf".equalsIgnoreCase(declaredContentType)) {
            return "application/pdf";
        }
        throw new IllegalArgumentException("The uploaded file must be a valid JPEG, PNG, WebP image, or PDF document.");
    }

    public record StoredDocument(String storageName, String originalName, String contentType, long sizeBytes) {}
}

