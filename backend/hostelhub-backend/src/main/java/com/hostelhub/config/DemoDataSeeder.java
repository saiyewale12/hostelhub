package com.hostelhub.config;

import com.hostelhub.entity.Hostel;
import com.hostelhub.entity.User;
import com.hostelhub.repository.HostelRepository;
import com.hostelhub.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Seeds local demo accounts only when the explicit dev profile is active. */
@Component
@Profile("dev")
public class DemoDataSeeder implements CommandLineRunner {
    private static final String DEMO_HOSTEL_EMAIL = "contact@hostelhub-demo.local";
    private static final String DEMO_PASSWORD_DEFAULT = "HostelHubDemo!2026";

    private final HostelRepository hostelRepository;
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Value("${hostelhub.demo.password:" + DEMO_PASSWORD_DEFAULT + "}")
    private String demoPassword;

    public DemoDataSeeder(HostelRepository hostelRepository, UserRepository userRepository) {
        this.hostelRepository = hostelRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Hostel demoHostel = hostelRepository.findByEmail(DEMO_HOSTEL_EMAIL)
                .orElseGet(() -> hostelRepository.save(new Hostel(
                        "HostelHub Demo Residence",
                        DEMO_HOSTEL_EMAIL,
                        "+919876500001",
                        "Demo Road, Shivajinagar, Pune, Maharashtra 411005")));

        seedUser("Super Admin", "superadmin@hostelhub.local", "+919876500010", "SUPER_ADMIN", null);
        seedUser("Demo Owner", "owner@hostelhub.local", "+919876500012", "OWNER", demoHostel);
        seedUser("Demo Warden", "warden@hostelhub.local", "+919876500013", "WARDEN", demoHostel);
        seedUser("Demo Student", "student@hostelhub.local", "+919876500014", "STUDENT", demoHostel);
    }

    private void seedUser(String name, String email, String phone, String role, Hostel hostel) {
        if (userRepository.existsByEmail(email)) {
            return;
        }

        User user = new User(name, email, passwordEncoder.encode(demoPassword), phone, role);
        user.setHostel(hostel);
        userRepository.save(user);
    }
}
