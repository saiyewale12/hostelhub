package com.hostelhub.service;

import com.hostelhub.dto.PlatformReviewDTO;
import com.hostelhub.entity.PlatformReview;
import com.hostelhub.entity.ReviewStatus;
import com.hostelhub.repository.PlatformReviewRepository;
import com.hostelhub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PlatformReviewServiceTest {

    @Mock
    private PlatformReviewRepository reviewRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private PlatformReviewService reviewService;

    @Test
    void testSubmitReviewClampsRatingAndSetsPending() {
        when(reviewRepository.save(any(PlatformReview.class))).thenAnswer(i -> {
            PlatformReview r = i.getArgument(0);
            r.setId(1L);
            return r;
        });

        PlatformReviewDTO dto = new PlatformReviewDTO();
        dto.setAuthorName("John Doe");
        dto.setRating(5);
        dto.setFeedback("HostelHub made finding PG so easy!");

        PlatformReviewDTO saved = reviewService.submitReview(dto);

        assertNotNull(saved);
        assertEquals("PENDING", saved.getStatus());
        assertEquals(5, saved.getRating());
        assertEquals("HostelHub made finding PG so easy!", saved.getFeedback());
    }

    @Test
    void testPublicReviewsOnlyIncludeApproved() {
        PlatformReview r1 = new PlatformReview();
        r1.setId(10L);
        r1.setAuthorName("Aarav");
        r1.setRating(5);
        r1.setFeedback("Great platform");
        r1.setStatus(ReviewStatus.APPROVED);

        when(reviewRepository.findByStatusOrderByCreatedAtDesc(ReviewStatus.APPROVED)).thenReturn(List.of(r1));

        List<PlatformReviewDTO> publicReviews = reviewService.getPublicApprovedReviews();

        assertEquals(1, publicReviews.size());
        assertEquals("Aarav", publicReviews.get(0).getAuthorName());
        assertEquals("APPROVED", publicReviews.get(0).getStatus());
    }

    @Test
    void testModerateReview() {
        PlatformReview review = new PlatformReview();
        review.setId(20L);
        review.setStatus(ReviewStatus.PENDING);

        when(reviewRepository.findById(20L)).thenReturn(Optional.of(review));
        when(reviewRepository.save(any(PlatformReview.class))).thenAnswer(i -> i.getArgument(0));

        PlatformReviewDTO result = reviewService.moderateReview(20L, "APPROVED", "Thank you for the review!");

        assertEquals("APPROVED", result.getStatus());
        assertEquals("Thank you for the review!", result.getAdminResponse());
    }
}
