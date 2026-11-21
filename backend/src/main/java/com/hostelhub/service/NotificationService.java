package com.hostelhub.service;

import com.hostelhub.dto.NotificationDTO;
import com.hostelhub.entity.Notification;
import com.hostelhub.entity.User;
import com.hostelhub.exception.ResourceNotFoundException;
import com.hostelhub.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private static final Long SSE_TIMEOUT = 30 * 60 * 1000L; // 30 minutes stream timeout

    private final NotificationRepository notificationRepository;
    private final Map<Long, List<SseEmitter>> userEmitters = new ConcurrentHashMap<>();

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    /**
     * Subscribe an authenticated user to real-time Server-Sent Events (SSE) notification stream.
     */
    public SseEmitter subscribe(Long userId) {
        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT);
        userEmitters.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        emitter.onCompletion(() -> removeEmitter(userId, emitter));
        emitter.onTimeout(() -> removeEmitter(userId, emitter));
        emitter.onError((ex) -> removeEmitter(userId, emitter));

        // Send initial connection event to confirm handshake
        try {
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data("Stream connected successfully"));
        } catch (IOException e) {
            removeEmitter(userId, emitter);
        }

        return emitter;
    }

    private void removeEmitter(Long userId, SseEmitter emitter) {
        List<SseEmitter> list = userEmitters.get(userId);
        if (list != null) {
            list.remove(emitter);
            if (list.isEmpty()) {
                userEmitters.remove(userId);
            }
        }
    }

    /**
     * Send real-time notification to all active client connections of a user.
     */
    public void pushNotificationToUser(Long userId, NotificationDTO dto) {
        List<SseEmitter> list = userEmitters.get(userId);
        if (list != null && !list.isEmpty()) {
            for (SseEmitter emitter : list) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("notification")
                            .data(dto));
                } catch (Exception e) {
                    removeEmitter(userId, emitter);
                }
            }
        }
    }

    @Transactional
    public Notification createNotification(User user, String title, String message, String category, String linkUrl) {
        if (user == null) return null;
        Notification notification = new Notification(user, title, message, category, linkUrl);
        Notification saved = notificationRepository.save(notification);

        // Push notification in real-time to active SSE streams
        try {
            pushNotificationToUser(user.getId(), toDTO(saved));
        } catch (Exception e) {
            log.warn("Could not push SSE notification to user {}", user.getId(), e);
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public List<NotificationDTO> getNotificationsForUser(User user) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(User user) {
        return notificationRepository.countByUserIdAndIsReadFalse(user.getId());
    }

    @Transactional
    public void markAsRead(User user, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + notificationId));
        if (notification.getUser().getId().equals(user.getId())) {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        }
    }

    @Transactional
    public void markAllAsRead(User user) {
        notificationRepository.markAllAsReadForUser(user.getId());
    }

    private NotificationDTO toDTO(Notification n) {
        return new NotificationDTO(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getCategory(),
                n.getLinkUrl(),
                n.getIsRead(),
                n.getCreatedAt()
        );
    }
}
