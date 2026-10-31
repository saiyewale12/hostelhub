package com.hostelhub.service;

import com.hostelhub.dto.PlatformReviewDTO;
import com.hostelhub.entity.PlatformReview;
import com.hostelhub.entity.ReviewStatus;
import com.hostelhub.entity.User;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.PlatformReviewRepository;
import com.hostelhub.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PlatformReviewService {

    private final PlatformReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public PlatformReviewService(PlatformReviewRepository reviewRepository,
                                 UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public PlatformReviewDTO submitReview(PlatformReviewDTO dto) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = null;
        if (auth != null && auth.isAuthenticated() && auth.getName() != null) {
            user = userRepository.findByEmail(auth.getName()).orElse(null);
        }

        PlatformReview review = new PlatformReview();
        review.setUser(user);
        review.setAuthorName(user != null ? user.getName() : (dto.getAuthorName() != null ? dto.getAuthorName() : "Community Member"));
        review.setRating(Math.max(1, Math.min(5, dto.getRating())));
        review.setFeedback(dto.getFeedback().trim());
        review.setStatus(ReviewStatus.PENDING);

        return toDTO(reviewRepository.save(review));
    }

    public List<PlatformReviewDTO> getPublicApprovedReviews() {
        return reviewRepository.findByStatusOrderByCreatedAtDesc(ReviewStatus.APPROVED).stream()
                .map(this::toPublicDTO)
                .collect(Collectors.toList());
    }

    public List<PlatformReviewDTO> getAllReviewsForAdmin() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public PlatformReviewDTO moderateReview(Long id, String statusStr, String adminResponse) {
        PlatformReview review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));

        try {
            ReviewStatus status = ReviewStatus.valueOf(statusStr.trim().toUpperCase());
            review.setStatus(status);
        } catch (Exception ignored) {}

        if (adminResponse != null) {
            review.setAdminResponse(adminResponse.trim());
        }

        return toDTO(reviewRepository.save(review));
    }

    private PlatformReviewDTO toPublicDTO(PlatformReview r) {
        PlatformReviewDTO dto = new PlatformReviewDTO();
        dto.setId(r.getId());
        dto.setAuthorName(r.getAuthorName());
        dto.setRating(r.getRating());
        dto.setFeedback(r.getFeedback());
        dto.setStatus(r.getStatus().name());
        dto.setAdminResponse(r.getAdminResponse());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }

    private PlatformReviewDTO toDTO(PlatformReview r) {
        PlatformReviewDTO dto = toPublicDTO(r);
        return dto;
    }
}
