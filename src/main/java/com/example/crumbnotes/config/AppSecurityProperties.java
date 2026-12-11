package com.example.crumbnotes.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Thuộc tính cấu hình bảo mật JWT và tài khoản quản trị mặc định.
 */
@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppSecurityProperties {

    private Security security = new Security();

    private Admin admin = new Admin();

    /**
     * Cấu hình nhóm thuộc tính bảo mật.
     */
    @Getter
    @Setter
    public static class Security {

        private Jwt jwt = new Jwt();
    }

    /**
     * Cấu hình khóa ký và thời hạn token JWT.
     */
    @Getter
    @Setter
    public static class Jwt {

        private String secret = "";

        private long expirationMinutes = 480;
    }

    /**
     * Thông tin khởi tạo tài khoản quản trị ban đầu từ biến môi trường.
     */
    @Getter
    @Setter
    public static class Admin {

        private String username = "";

        private String password = "";
    }
}
