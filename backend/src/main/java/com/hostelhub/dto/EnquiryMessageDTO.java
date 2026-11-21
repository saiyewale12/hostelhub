package com.hostelhub.dto;

import com.hostelhub.entity.EnquiryMessageType;
import java.time.LocalDateTime;

public record EnquiryMessageDTO(
    Long id,
    Long senderId,
    String senderName,
    String senderRole,
    EnquiryMessageType messageType,
    String content,
    Boolean isRead,
    LocalDateTime createdAt
) {}
