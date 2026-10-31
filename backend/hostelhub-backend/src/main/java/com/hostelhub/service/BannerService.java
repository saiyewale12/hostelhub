package com.hostelhub.service;

import com.hostelhub.dto.BannerDTO;
import com.hostelhub.entity.Banner;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.BannerRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BannerService {

    public static final String DEFAULT_HERO_IMAGE_KEY = "DEFAULT_HERO";
    public static final String DEFAULT_HERO_TITLE = "Find Your Perfect Stay for a Brighter Tomorrow";
    public static final String DEFAULT_HERO_DESCRIPTION = "Explore hostels and rooms near your college, compare real availability, and find a place that feels right for your next chapter.";

    private final BannerRepository bannerRepository;

    public BannerService(BannerRepository bannerRepository) {
        this.bannerRepository = bannerRepository;
    }

    @PostConstruct
    @Transactional
    public void initDefaultHeroBanner() {
        if (bannerRepository.count() == 0) {
            Banner defaultBanner = new Banner();
            defaultBanner.setTitle(DEFAULT_HERO_TITLE);
            defaultBanner.setDescription(DEFAULT_HERO_DESCRIPTION);
            defaultBanner.setImageUrl(DEFAULT_HERO_IMAGE_KEY);
            defaultBanner.setDestinationUrl("#hostel-listings");
            defaultBanner.setDisplayOrder(1);
            defaultBanner.setActive(true);
            bannerRepository.save(defaultBanner);
        } else {
            List<Banner> existing = bannerRepository.findAll();
            for (Banner b : existing) {
                if (b.getImageUrl() != null && b.getImageUrl().contains("/api/discovery/banners/images/")) {
                    b.setImageUrl(DEFAULT_HERO_IMAGE_KEY);
                    bannerRepository.save(b);
                }
            }
        }
    }

    public List<BannerDTO> getActiveBanners() {
        List<Banner> active = bannerRepository.findByActiveTrueOrderByDisplayOrderAsc();
        if (active.isEmpty()) {
            initDefaultHeroBanner();
            active = bannerRepository.findByActiveTrueOrderByDisplayOrderAsc();
        }
        return active.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<BannerDTO> getAllBannersForAdmin() {
        List<Banner> all = bannerRepository.findAllByOrderByDisplayOrderAsc();
        if (all.isEmpty()) {
            initDefaultHeroBanner();
            all = bannerRepository.findAllByOrderByDisplayOrderAsc();
        }
        return all.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public BannerDTO getBannerById(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner not found with id: " + id));
        return toDTO(banner);
    }

    @Transactional
    public BannerDTO createBanner(BannerDTO dto) {
        Banner banner = new Banner();
        banner.setTitle(dto.getTitle());
        banner.setDescription(dto.getDescription());
        banner.setImageUrl(dto.getImageUrl() != null && !dto.getImageUrl().isBlank()
                ? dto.getImageUrl().trim()
                : DEFAULT_HERO_IMAGE_KEY);
        banner.setDestinationUrl(dto.getDestinationUrl());
        banner.setDisplayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0);
        banner.setActive(dto.getActive() != null ? dto.getActive() : true);
        banner.setStartDate(dto.getStartDate());
        banner.setEndDate(dto.getEndDate());

        return toDTO(bannerRepository.save(banner));
    }

    @Transactional
    public BannerDTO updateBanner(Long id, BannerDTO dto) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner not found with id: " + id));

        banner.setTitle(dto.getTitle());
        banner.setDescription(dto.getDescription());
        if (dto.getImageUrl() != null && !dto.getImageUrl().isBlank()) {
            banner.setImageUrl(dto.getImageUrl().trim());
        }
        banner.setDestinationUrl(dto.getDestinationUrl());
        if (dto.getDisplayOrder() != null) banner.setDisplayOrder(dto.getDisplayOrder());
        if (dto.getActive() != null) banner.setActive(dto.getActive());
        banner.setStartDate(dto.getStartDate());
        banner.setEndDate(dto.getEndDate());

        return toDTO(bannerRepository.save(banner));
    }

    @Transactional
    public BannerDTO toggleActive(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner not found with id: " + id));
        banner.setActive(!Boolean.TRUE.equals(banner.getActive()));
        return toDTO(bannerRepository.save(banner));
    }

    @Transactional
    public void deleteBanner(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Banner not found with id: " + id));
        bannerRepository.delete(banner);
    }

    private BannerDTO toDTO(Banner b) {
        BannerDTO dto = new BannerDTO();
        dto.setId(b.getId());
        dto.setTitle(b.getTitle());
        dto.setDescription(b.getDescription());
        dto.setImageUrl(b.getImageUrl());
        dto.setDestinationUrl(b.getDestinationUrl());
        dto.setDisplayOrder(b.getDisplayOrder());
        dto.setActive(b.getActive());
        dto.setStartDate(b.getStartDate());
        dto.setEndDate(b.getEndDate());
        dto.setCreatedAt(b.getCreatedAt());
        return dto;
    }
}
