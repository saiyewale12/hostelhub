package com.hostelhub.repository;

import com.hostelhub.entity.Enquiry;
import com.hostelhub.entity.EnquiryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {

    List<Enquiry> findByStudentIdOrderByUpdatedAtDesc(Long studentId);

    List<Enquiry> findByHostelIdOrderByUpdatedAtDesc(Long hostelId);

    List<Enquiry> findByHostelIdAndRoomIdOrderByUpdatedAtDesc(Long hostelId, Long roomId);

    List<Enquiry> findByHostelIdAndStatusOrderByUpdatedAtDesc(Long hostelId, EnquiryStatus status);

    List<Enquiry> findByHostelIdAndRoomIdAndStatusOrderByUpdatedAtDesc(Long hostelId, Long roomId, EnquiryStatus status);

    boolean existsByStudentIdAndRoomIdAndStatusIn(Long studentId, Long roomId, Collection<EnquiryStatus> statuses);

    Optional<Enquiry> findByReferenceNumber(String referenceNumber);

    long countByRoomIdAndStatusIn(Long roomId, Collection<EnquiryStatus> statuses);
}
