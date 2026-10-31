package com.hostelhub.controller;

import com.hostelhub.dto.PlatformReviewDTO;
import com.hostelhub.service.PlatformReviewService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@Tag(name = "Platform Reviews", description = "HostelHub platform reviews, ratings, and moderation")
public class PlatformReviewController {

    private final PlatformReviewService reviewService;

    public PlatformReviewController(PlatformReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/api/reviews/public")
    public ResponseEntity<List<PlatformReviewDTO>> getPublicApprovedReviews() {
        return ResponseEntity.ok(reviewService.getPublicApprovedReviews());
    }

    @PostMapping("/api/reviews")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<PlatformReviewDTO> submitReview(@Valid @RequestBody PlatformReviewDTO dto) {
        return new ResponseEntity<>(reviewService.submitReview(dto), HttpStatus.CREATED);
    }

    @GetMapping("/api/admin/reviews")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<PlatformReviewDTO>> getAdminReviewQueue() {
        return ResponseEntity.ok(reviewService.getAllReviewsForAdmin());
    }

    @PostMapping("/api/admin/reviews/{id}/moderate")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<PlatformReviewDTO> moderateReview(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "APPROVED");
        String response = body.get("adminResponse");
        return ResponseEntity.ok(reviewService.moderateReview(id, status, response));
    }
}
