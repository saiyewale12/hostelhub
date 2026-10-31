package com.hostelhub.controller;

import com.hostelhub.dto.BannerDTO;
import com.hostelhub.service.BannerService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Banners", description = "Homepage hero banner management via cloud URLs and presets")
public class BannerController {

    private final BannerService bannerService;

    public BannerController(BannerService bannerService) {
        this.bannerService = bannerService;
    }

    @GetMapping("/api/discovery/banners")
    public ResponseEntity<List<BannerDTO>> getActiveBanners() {
        return ResponseEntity.ok(bannerService.getActiveBanners());
    }

    @GetMapping("/api/admin/banners")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<BannerDTO>> getAllBannersForAdmin() {
        return ResponseEntity.ok(bannerService.getAllBannersForAdmin());
    }

    @PostMapping("/api/admin/banners")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<BannerDTO> createBanner(@Valid @RequestBody BannerDTO dto) {
        return new ResponseEntity<>(bannerService.createBanner(dto), HttpStatus.CREATED);
    }

    @PutMapping("/api/admin/banners/{id}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<BannerDTO> updateBanner(@PathVariable Long id, @Valid @RequestBody BannerDTO dto) {
        return ResponseEntity.ok(bannerService.updateBanner(id, dto));
    }

    @PostMapping("/api/admin/banners/{id}/toggle")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<BannerDTO> toggleBanner(@PathVariable Long id) {
        return ResponseEntity.ok(bannerService.toggleActive(id));
    }

    @DeleteMapping("/api/admin/banners/{id}")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> deleteBanner(@PathVariable Long id) {
        bannerService.deleteBanner(id);
        return ResponseEntity.noContent().build();
    }
}
