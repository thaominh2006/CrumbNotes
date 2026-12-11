package com.example.crumbnotes.config;

import com.example.crumbnotes.entity.AdminUser;
import com.example.crumbnotes.repository.AdminUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Bộ khởi tạo tài khoản quản trị đầu tiên khi hệ thống chưa có tài khoản nào.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final int MIN_PASSWORD_LENGTH = 12;
    private static final String PLACEHOLDER_PREFIX = "CHANGE_ME";

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppSecurityProperties appSecurityProperties;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (adminUserRepository.count() > 0) {
            return;
        }

        String username = appSecurityProperties.getAdmin().getUsername();
        String password = appSecurityProperties.getAdmin().getPassword();

        if (!StringUtils.hasText(username)
            || !StringUtils.hasText(password)
            || password.length() < MIN_PASSWORD_LENGTH
            || password.startsWith(PLACEHOLDER_PREFIX)) {
            log.warn(
                "Bỏ qua khởi tạo tài khoản quản trị ban đầu do chưa cấu hình hợp lệ "
                    + "(cần tên đăng nhập khác rỗng, mật khẩu tối thiểu 12 ký tự và không bắt đầu bằng CHANGE_ME)."
            );
            return;
        }

        AdminUser admin = new AdminUser();
        admin.setUsername(username.trim());
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole("ROLE_ADMIN");
        admin.setEnabled(true);
        adminUserRepository.save(admin);

        log.info("Đã khởi tạo tài khoản quản trị ban đầu cho '{}'.", admin.getUsername());
    }
}
