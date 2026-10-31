package com.hostelhub.repository;

import com.hostelhub.entity.OwnerApplication;
import com.hostelhub.entity.OwnerApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OwnerApplicationRepository extends JpaRepository<OwnerApplication, Long> {
    List<OwnerApplication> findByOwnerIdOrderByUpdatedAtDesc(Long ownerId);
    List<OwnerApplication> findAllByOrderByUpdatedAtDesc();
    List<OwnerApplication> findByStatusInOrderByUpdatedAtDesc(List<OwnerApplicationStatus> statuses);
    Optional<OwnerApplication> findByIdAndOwnerId(Long id, Long ownerId);
    Optional<OwnerApplication> findFirstByOwner_Hostel_IdOrderByUpdatedAtDesc(Long hostelId);
}
