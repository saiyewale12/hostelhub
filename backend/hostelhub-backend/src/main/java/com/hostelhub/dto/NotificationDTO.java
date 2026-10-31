package com.hostelhub.dto;

import java.time.LocalDateTime;

public record NotificationDTO(
    Long id,
    String title,
    String message,
    String category,
    String linkUrl,
    Boolean isRead,
    LocalDateTime createdAt
) {}
