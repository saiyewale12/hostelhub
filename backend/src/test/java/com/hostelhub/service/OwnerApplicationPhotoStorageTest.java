package com.hostelhub.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class OwnerApplicationPhotoStorageTest {

    @TempDir
    Path tempDir;

    @Test
    void testStoreLegalDocument_AcceptsPdfUnder5Mb() {
        OwnerApplicationPhotoStorage storage = new OwnerApplicationPhotoStorage(tempDir.toString());
        byte[] pdfBytes = "%PDF-1.4\n%fake-pdf-content".getBytes();
        MockMultipartFile file = new MockMultipartFile("file", "pan-card.pdf", "application/pdf", pdfBytes);

        OwnerApplicationPhotoStorage.StoredPhoto stored = storage.store(file, true);

        assertNotNull(stored);
        assertEquals("application/pdf", stored.contentType());
        assertEquals("pan-card.pdf", stored.originalName());
        assertTrue(stored.storageName().endsWith(".pdf"));
    }

    @Test
    void testStoreLegalDocument_RejectsFileOver5Mb() {
        OwnerApplicationPhotoStorage storage = new OwnerApplicationPhotoStorage(tempDir.toString());
        byte[] oversized = new byte[5 * 1024 * 1024 + 1];
        oversized[0] = '%';
        oversized[1] = 'P';
        oversized[2] = 'D';
        oversized[3] = 'F';
        oversized[4] = '-';
        MockMultipartFile file = new MockMultipartFile("file", "large-doc.pdf", "application/pdf", oversized);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> storage.store(file, true));
        assertTrue(ex.getMessage().contains("5 MB or smaller"));
    }

    @Test
    void testStoreLegalDocument_RejectsUnsupportedTextFile() {
        OwnerApplicationPhotoStorage storage = new OwnerApplicationPhotoStorage(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile("file", "notes.txt", "text/plain", "hello world".getBytes());

        assertThrows(IllegalArgumentException.class, () -> storage.store(file, true));
    }
}

