package com.hostelhub.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final List<String> allowedOrigins;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            @Value("${cors.allowed-origins:http://localhost:5173}") String allowedOriginsRaw) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.allowedOrigins = Arrays.stream(allowedOriginsRaw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(exception -> exception
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"status\":401,\"error\":\"Unauthorized\",\"message\":\"Unauthorized access\"}");
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"status\":403,\"error\":\"Forbidden\",\"message\":\"Access denied\"}");
                })
            )
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                .requestMatchers("/api/health", "/api/users/login").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/discovery/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/reviews/public").permitAll()
                .requestMatchers("/api/allocations/my").hasAnyRole("STUDENT", "USER", "OWNER", "ROOM_OWNER", "WARDEN", "SUPER_ADMIN", "ADMIN")
                .requestMatchers("/api/allocations/**").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN", "SUPER_ADMIN", "ADMIN")
                .requestMatchers("/api/owner/wardens/**").hasAnyRole("OWNER", "ROOM_OWNER", "SUPER_ADMIN", "ADMIN")
                .requestMatchers("/api/reviews/**").hasAnyRole("STUDENT", "USER", "OWNER", "ROOM_OWNER", "PENDING_OWNER", "WARDEN", "SUPER_ADMIN", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/users").permitAll()
                .requestMatchers("/api/superadmin/owner-applications/**", "/api/admin/owner-applications/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                .requestMatchers("/api/admin/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                .requestMatchers("/api/owner/applications/**").hasAnyRole("OWNER", "ROOM_OWNER", "PENDING_OWNER", "STUDENT", "USER")
                .requestMatchers(HttpMethod.GET, "/api/owner-applications/*/photos/*").hasAnyRole("OWNER", "ROOM_OWNER", "PENDING_OWNER", "STUDENT", "USER", "SUPER_ADMIN", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/hostels").hasAnyRole("SUPER_ADMIN", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/hostels/me").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN", "SUPER_ADMIN", "ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/hostels/me").hasAnyRole("OWNER", "ROOM_OWNER")
                .requestMatchers(HttpMethod.POST, "/api/hostels/me/image").hasAnyRole("OWNER", "ROOM_OWNER")
                .requestMatchers(HttpMethod.GET, "/api/hostels/**").hasAnyRole("SUPER_ADMIN", "ADMIN", "OWNER", "ROOM_OWNER", "PENDING_OWNER", "WARDEN", "STUDENT", "USER")
                .requestMatchers(HttpMethod.DELETE, "/api/users/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/users").hasAnyRole("SUPER_ADMIN", "ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/users/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/users/*").hasAnyRole("SUPER_ADMIN", "ADMIN", "OWNER", "ROOM_OWNER", "PENDING_OWNER", "WARDEN", "STUDENT", "USER")
                .requestMatchers(HttpMethod.POST, "/api/rooms").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN")
                .requestMatchers(HttpMethod.PUT, "/api/rooms/**").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN")
                .requestMatchers(HttpMethod.DELETE, "/api/rooms/**").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN")
                .requestMatchers("/api/rooms/*/capacity").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN", "SUPER_ADMIN", "ADMIN")
                .requestMatchers("/api/rooms/**").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN", "STUDENT", "USER")
                .requestMatchers("/api/rooms").hasAnyRole("OWNER", "ROOM_OWNER", "WARDEN", "STUDENT", "USER")
                .requestMatchers("/api/enquiries/**").authenticated()
                .requestMatchers("/api/notifications/**").authenticated()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins.isEmpty() ? List.of("http://localhost:5173") : allowedOrigins);
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
