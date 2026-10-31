package com.hostelhub.repository;

import com.hostelhub.entity.EnquiryMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnquiryMessageRepository extends JpaRepository<EnquiryMessage, Long> {

    List<EnquiryMessage> findByEnquiryIdOrderByCreatedAtAsc(Long enquiryId);
}
