package com.hostelhub.controller;

import com.hostelhub.service.OwnerApplicationService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/owner-applications/{applicationId}/photos")
@Tag(name = "Owner application images", description = "Private room-photo previews for the owner and super-admin reviewer")
@SecurityRequirement(name = "bearerAuth")
public class OwnerApplicationPhotoController {
    private final OwnerApplicationService service;

    public OwnerApplicationPhotoController(OwnerApplicationService service) { this.service = service; }

    @GetMapping("/{photoId}")
    public ResponseEntity<Resource> getPhoto(@PathVariable Long applicationId, @PathVariable Long photoId) {
        OwnerApplicationService.StoredImage image = service.getPhoto(applicationId, photoId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline().filename(image.originalName()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(image.resource());
    }
}
