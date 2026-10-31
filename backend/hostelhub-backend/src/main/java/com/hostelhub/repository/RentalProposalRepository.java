package com.hostelhub.repository;

import com.hostelhub.entity.RentalProposal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RentalProposalRepository extends JpaRepository<RentalProposal, Long> {

    List<RentalProposal> findByEnquiryIdOrderByVersionDesc(Long enquiryId);

    Optional<RentalProposal> findFirstByEnquiryIdOrderByVersionDesc(Long enquiryId);

    Optional<RentalProposal> findByIdAndEnquiryId(Long id, Long enquiryId);
}
