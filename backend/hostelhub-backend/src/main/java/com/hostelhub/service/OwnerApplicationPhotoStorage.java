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
    private static final long MAX_BYTES = 10L * 1024 * 1024;

    public OwnerApplicationPhotoStorage(@Value("${hostelhub.uploads.location:./uploads}") String location) {
        this.root = Path.of(location).toAbsolutePath().normalize().resolve("owner-applications").normalize();
        if (!root.startsWith(Path.of(location).toAbsolutePath().normalize())) {
            throw new IllegalArgumentException("Upload directory must be a child of the configured storage location.");
        }
    }

    public StoredPhoto store(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Choose an image to upload.");
        if (file.getSize() > MAX_BYTES) throw new IllegalArgumentException("Each room photo must be 10 MB or smaller.");
        try {
            byte[] bytes = file.getBytes();
            String contentType = detectContentType(bytes);
            String extension = switch (contentType) {
                case "image/jpeg" -> ".jpg";
                case "image/png" -> ".png";
                case "image/webp" -> ".webp";
                default -> throw new IllegalArgumentException("Only JPEG, PNG, and WebP images are accepted.");
            };
            String storageName = UUID.randomUUID() + extension;
            Path destination = root.resolve(storageName).normalize();
            if (!destination.startsWith(root)) throw new IllegalArgumentException("Invalid storage path.");
            Files.createDirectories(root);
            Files.write(destination, bytes);
            String originalName = file.getOriginalFilename() == null ? "room-photo" : Path.of(file.getOriginalFilename()).getFileName().toString();
            if (originalName.length() > 120) originalName = originalName.substring(originalName.length() - 120);
            return new StoredPhoto(storageName, originalName, contentType, bytes.length);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store the image.", ex);
        }
    }

    public Path resolve(String storageName) {
        Path path = root.resolve(storageName).normalize();
        if (!path.startsWith(root)) throw new IllegalArgumentException("Invalid storage path.");
        return path;
    }

    public void delete(String storageName) {
        try { Files.deleteIfExists(resolve(storageName)); }
        catch (IOException ex) { throw new IllegalStateException("Could not delete the stored image.", ex); }
    }

    private String detectContentType(byte[] bytes) {
        if (bytes.length >= 3 && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (bytes.length >= 8 && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47 && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) return "image/png";
        if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F' && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') return "image/webp";
        throw new IllegalArgumentException("The uploaded file is not a supported JPEG, PNG, or WebP image.");
    }

    public record StoredPhoto(String storageName, String originalName, String contentType, long sizeBytes) { }
}
