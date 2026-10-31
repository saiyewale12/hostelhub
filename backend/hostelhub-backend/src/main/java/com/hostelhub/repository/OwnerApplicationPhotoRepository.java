package com.hostelhub.repository;

import com.hostelhub.entity.OwnerApplicationPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OwnerApplicationPhotoRepository extends JpaRepository<OwnerApplicationPhoto, Long> {
    Optional<OwnerApplicationPhoto> findByIdAndApplicationId(Long id, Long applicationId);
}
