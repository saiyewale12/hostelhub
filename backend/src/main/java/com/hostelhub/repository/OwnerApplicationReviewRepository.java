package com.hostelhub.repository;

import com.hostelhub.entity.OwnerApplicationReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OwnerApplicationReviewRepository extends JpaRepository<OwnerApplicationReview, Long> {

    @Modifying
    @Query("DELETE FROM OwnerApplicationReview r WHERE r.application.owner.id = :ownerId")
    void deleteByApplicationOwnerId(@Param("ownerId") Long ownerId);

    @Modifying
    @Query("DELETE FROM OwnerApplicationReview r WHERE r.actor.id = :actorId")
    void deleteByActorId(@Param("actorId") Long actorId);
}

