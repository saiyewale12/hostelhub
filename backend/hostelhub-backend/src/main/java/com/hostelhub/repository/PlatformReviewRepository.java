package com.hostelhub.repository;

import com.hostelhub.entity.PlatformReview;
import com.hostelhub.entity.ReviewStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PlatformReviewRepository extends JpaRepository<PlatformReview, Long> {

    List<PlatformReview> findByStatusOrderByCreatedAtDesc(ReviewStatus status);

    List<PlatformReview> findAllByOrderByCreatedAtDesc();
}
