package com.hostelhub.service;

import com.hostelhub.dto.NotificationDTO;
import com.hostelhub.entity.Notification;
import com.hostelhub.entity.User;
import com.hostelhub.repository.NotificationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private NotificationService notificationService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(10L);
        testUser.setEmail("student@test.com");
    }

    @Test
    void testSubscribeReturnsActiveSseEmitter() {
        SseEmitter emitter = notificationService.subscribe(testUser.getId());
        assertNotNull(emitter);
        assertEquals(30 * 60 * 1000L, emitter.getTimeout());
    }

    @Test
    void testCreateNotificationSavesAndPushesNotification() {
        Notification notification = new Notification(testUser, "Test Title", "Test Message", "SYSTEM", "/test");
        notification.setId(101L);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setIsRead(false);

        when(notificationRepository.save(any(Notification.class))).thenReturn(notification);

        // Also test with an active subscriber
        SseEmitter emitter = notificationService.subscribe(testUser.getId());
        assertNotNull(emitter);

        Notification saved = notificationService.createNotification(testUser, "Test Title", "Test Message", "SYSTEM", "/test");

        assertNotNull(saved);
        assertEquals("Test Title", saved.getTitle());
        verify(notificationRepository, times(1)).save(any(Notification.class));
    }

    @Test
    void testCreateNotificationWithNullUserReturnsNull() {
        Notification saved = notificationService.createNotification(null, "Title", "Message", "SYSTEM", null);
        assertNull(saved);
        verify(notificationRepository, never()).save(any(Notification.class));
    }

    @Test
    void testGetNotificationsForUser() {
        Notification notification = new Notification(testUser, "Alert", "Body", "SYSTEM", null);
        notification.setId(1L);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setIsRead(false);

        when(notificationRepository.findByUserIdOrderByCreatedAtDesc(testUser.getId()))
                .thenReturn(List.of(notification));

        List<NotificationDTO> result = notificationService.getNotificationsForUser(testUser);

        assertEquals(1, result.size());
        assertEquals("Alert", result.get(0).title());
    }

    @Test
    void testGetUnreadCount() {
        when(notificationRepository.countByUserIdAndIsReadFalse(testUser.getId())).thenReturn(5L);

        long count = notificationService.getUnreadCount(testUser);

        assertEquals(5L, count);
    }

    @Test
    void testMarkAsReadWhenUserMatches() {
        Notification notification = new Notification(testUser, "Alert", "Body", "SYSTEM", null);
        notification.setId(20L);
        notification.setIsRead(false);

        when(notificationRepository.findById(20L)).thenReturn(Optional.of(notification));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        notificationService.markAsRead(testUser, 20L);

        assertTrue(notification.getIsRead());
        verify(notificationRepository, times(1)).save(notification);
    }

    @Test
    void testMarkAllAsReadDelegatesToRepository() {
        notificationService.markAllAsRead(testUser);
        verify(notificationRepository, times(1)).markAllAsReadForUser(testUser.getId());
    }
}
