package com.hostelhub.controller;

import com.hostelhub.dto.OwnerApplicationReplyRequest;
import com.hostelhub.dto.OwnerApplicationRequest;
import com.hostelhub.dto.OwnerApplicationResponse;
import com.hostelhub.entity.OwnerApplication;
import com.hostelhub.service.OwnerApplicationService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/owner/applications")
@Tag(name = "Owner onboarding", description = "Owner property application, room photos, and review replies")
@SecurityRequirement(name = "bearerAuth")
public class OwnerApplicationController {
    private final OwnerApplicationService service;

    public OwnerApplicationController(OwnerApplicationService service) { this.service = service; }

    @PostMapping
    public ResponseEntity<OwnerApplicationResponse> createDraft() {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createDraft());
    }

    @GetMapping
    public List<OwnerApplicationResponse> listMine() { return service.listMine(); }

    @GetMapping("/{id}")
    public OwnerApplicationResponse getMine(@PathVariable Long id) { return service.getMine(id); }

    @PutMapping("/{id}")
    public OwnerApplicationResponse update(@PathVariable Long id, @Valid @RequestBody OwnerApplicationRequest request) {
        return service.updateDraft(id, request);
    }

    @PostMapping("/{id}/photos")
    public ResponseEntity<OwnerApplicationResponse> uploadPhoto(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "documentType", required = false, defaultValue = "ROOM_PHOTO") String documentType) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.uploadPhoto(id, file, documentType));
    }

    @DeleteMapping("/{id}/photos/{photoId}")
    public ResponseEntity<Void> deletePhoto(@PathVariable Long id, @PathVariable Long photoId) {
        service.deletePhoto(id, photoId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/submit")
    public OwnerApplicationResponse submit(@PathVariable Long id) { return service.submit(id); }

    @PostMapping("/{id}/reply")
    public OwnerApplicationResponse reply(@PathVariable Long id, @Valid @RequestBody OwnerApplicationReplyRequest request) {
        return service.ownerReply(id, request);
    }
}
