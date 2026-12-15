package com.sathyabama.backend.config;

import com.sathyabama.backend.model.BankService;
import com.sathyabama.backend.model.Counter;
import com.sathyabama.backend.model.CounterStatus;
import com.sathyabama.backend.model.Role;
import com.sathyabama.backend.model.User;
import com.sathyabama.backend.repository.BankServiceRepository;
import com.sathyabama.backend.repository.CounterRepository;
import com.sathyabama.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Adds starter data the first time the application runs on an empty database.
 * Change or disable the demo accounts before using this anywhere real.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final BankServiceRepository serviceRepository;
    private final CounterRepository counterRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      BankServiceRepository serviceRepository,
                      CounterRepository counterRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.counterRepository = counterRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (serviceRepository.count() == 0) {
            serviceRepository.save(service("AO", "Account Opening", "Open a new savings or current account.", 25, false));
            serviceRepository.save(service("BI", "Balance Inquiry", "Check your account balance and recent activity.", 3, false));
            serviceRepository.save(service("CD", "Cash Deposit", "Deposit cash into your account.", 5, true));
            serviceRepository.save(service("CW", "Cash Withdrawal", "Withdraw cash from your account.", 5, true));
            serviceRepository.save(service("FT", "Fund Transfer", "Transfer funds to another account.", 8, false));
            log.info("Seeded banking services.");
        }

        User admin = ensureUser("Branch Admin", "admin@bank.com", "9000000001", "Admin@123", Role.ADMIN);
        User staff1 = ensureUser("Priya Staff", "staff1@bank.com", "9000000002", "Staff@123", Role.STAFF);
        User staff2 = ensureUser("Ravi Staff", "staff2@bank.com", "9000000003", "Staff@123", Role.STAFF);
        User customer = ensureUser("Demo Customer", "customer@bank.com", "9000000004", "Customer@123", Role.CUSTOMER);

        if (counterRepository.count() == 0) {
            for (int i = 1; i <= 4; i++) {
                Counter counter = new Counter();
                counter.setNumber(i);
                counter.setName("Counter " + i);
                counter.setStatus(CounterStatus.AVAILABLE);
                if (i == 1) {
                    counter.setAssignedStaff(staff1);
                } else if (i == 2) {
                    counter.setAssignedStaff(staff2);
                }
                counterRepository.save(counter);
            }
            log.info("Seeded 4 counters (counters 1 and 2 have staff assigned).");
        }

        log.info("Demo logins -> admin: {} / Admin@123 | staff: {} / Staff@123 | customer: {} / Customer@123",
                admin.getEmail(), staff1.getEmail(), customer.getEmail());
    }

    private BankService service(String code, String name, String description, int minutes, boolean requiresAmount) {
        BankService s = new BankService();
        s.setCode(code);
        s.setName(name);
        s.setDescription(description);
        s.setBaseMinutes(minutes);
        s.setRequiresAmount(requiresAmount);
        s.setActive(true);
        return s;
    }

    private User ensureUser(String fullName, String email, String phone, String password, Role role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            User u = new User();
            u.setFullName(fullName);
            u.setEmail(email);
            u.setPhone(phone);
            u.setPasswordHash(passwordEncoder.encode(password));
            u.setRole(role);
            u.setActive(true);
            return userRepository.save(u);
        });
    }
}
