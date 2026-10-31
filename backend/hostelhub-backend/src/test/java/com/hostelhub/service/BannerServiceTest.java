package com.hostelhub.service;

import com.hostelhub.dto.BannerDTO;
import com.hostelhub.entity.Banner;
import com.hostelhub.repository.BannerRepository;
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
class BannerServiceTest {

    @Mock
    private BannerRepository bannerRepository;

    @InjectMocks
    private BannerService bannerService;

    @Test
    void testGetActiveBannersReturnsOnlyActive() {
        Banner b1 = new Banner();
        b1.setId(1L);
        b1.setTitle("Welcome Offer");
        b1.setActive(true);
        b1.setDisplayOrder(1);

        when(bannerRepository.findByActiveTrueOrderByDisplayOrderAsc()).thenReturn(List.of(b1));

        List<BannerDTO> banners = bannerService.getActiveBanners();

        assertEquals(1, banners.size());
        assertEquals("Welcome Offer", banners.get(0).getTitle());
        assertTrue(banners.get(0).getActive());
    }

    @Test
    void testToggleBannerActive() {
        Banner banner = new Banner();
        banner.setId(2L);
        banner.setActive(true);

        when(bannerRepository.findById(2L)).thenReturn(Optional.of(banner));
        when(bannerRepository.save(any(Banner.class))).thenAnswer(i -> i.getArgument(0));

        BannerDTO result = bannerService.toggleActive(2L);

        assertFalse(result.getActive());
    }
}
