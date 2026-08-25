package com.hostelhub.security;

import com.hostelhub.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private User testUser;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey", "mockTestJwtSecretKeyMustBe256BitsLongMinimum123456!");
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 86400000L);

        testUser = new User("John Doe", "john@example.com", "password", "1234567890", "STUDENT");
        testUser.setId(1L);
    }

    @Test
    void testGenerateAndValidateToken() {
        String token = jwtService.generateToken(testUser);

        assertNotNull(token);
        assertFalse(token.isBlank());

        String extractedEmail = jwtService.extractEmail(token);
        assertEquals("john@example.com", extractedEmail);

        boolean isValid = jwtService.isTokenValid(token, "john@example.com");
        assertTrue(isValid);
    }

    @Test
    void testInvalidUserToken() {
        String token = jwtService.generateToken(testUser);

        boolean isValid = jwtService.isTokenValid(token, "wrong@example.com");
        assertFalse(isValid);
    }
}
