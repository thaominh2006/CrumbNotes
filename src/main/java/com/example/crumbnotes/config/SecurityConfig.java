package com.example.crumbnotes.config;

import com.example.crumbnotes.dto.response.ApiErrorResponse;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.util.StringUtils;
import tools.jackson.databind.json.JsonMapper;

/**
 * Cấu hình bảo mật stateless với JWT cho phần quản trị và giữ công khai phần đọc công thức.
 */
@Configuration
@EnableConfigurationProperties({AppSecurityProperties.class, StorageProperties.class})
@RequiredArgsConstructor
public class SecurityConfig {

    public static final String JWT_ISSUER = "crumb-notes";

    private static final int MIN_SECRET_BYTES = 32;
    private static final String PLACEHOLDER_PREFIX = "CHANGE_ME";

    private final AppSecurityProperties appSecurityProperties;

    /**
     * Kiểm tra khóa bí mật JWT ngay khi khởi động ứng dụng để dừng sớm nếu chưa hợp lệ.
     */
    @PostConstruct
    public void validateJwtSecret() {
        resolveSecretKey();
    }

    /**
     * Khởi tạo bộ mã hóa mật khẩu BCrypt.
     *
     * @return bộ mã hóa BCryptPasswordEncoder
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Khởi tạo {@link JwtEncoder} sử dụng thuật toán HMAC SHA-256.
     *
     * @return bộ tạo JWT
     */
    @Bean
    public JwtEncoder jwtEncoder() {
        return NimbusJwtEncoder.withSecretKey(resolveSecretKey())
            .algorithm(MacAlgorithm.HS256)
            .build();
    }

    /**
     * Khởi tạo {@link JwtDecoder} xác thực chữ ký HS256, thời hạn và issuer.
     *
     * @return bộ giải mã và xác thực JWT
     */
    @Bean
    public JwtDecoder jwtDecoder() {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(resolveSecretKey())
            .macAlgorithm(MacAlgorithm.HS256)
            .build();
        decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(JWT_ISSUER));
        return decoder;
    }

    /**
     * Ánh xạ claim roles trong JWT sang quyền hạn Spring Security mà không thêm tiền tố.
     *
     * @return bộ chuyển đổi xác thực JWT
     */
    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthoritiesClaimName("roles");
        authoritiesConverter.setAuthorityPrefix("");

        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);
        return converter;
    }

    /**
     * Cấu hình chuỗi bộ lọc bảo mật HTTP stateless và các quy tắc phân quyền.
     *
     * @param http đối tượng cấu hình HttpSecurity
     * @param jsonMapper bean JsonMapper dùng để ghi phản hồi lỗi chuẩn
     * @return chuỗi bộ lọc bảo mật
     * @throws Exception khi khởi tạo cấu hình bảo mật thất bại
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JsonMapper jsonMapper) throws Exception {
        return http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/api/recipes/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/categories").permitAll()
                .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                .requestMatchers("/error").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().denyAll()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
                .authenticationEntryPoint((request, response, authException) ->
                    writeSecurityError(
                        response,
                        request,
                        HttpStatus.UNAUTHORIZED,
                        "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn",
                        jsonMapper
                    )
                )
                .accessDeniedHandler((request, response, accessDeniedException) ->
                    writeSecurityError(
                        response,
                        request,
                        HttpStatus.FORBIDDEN,
                        "Bạn không có quyền thực hiện thao tác này",
                        jsonMapper
                    )
                )
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) ->
                    writeSecurityError(
                        response,
                        request,
                        HttpStatus.UNAUTHORIZED,
                        "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn",
                        jsonMapper
                    )
                )
                .accessDeniedHandler((request, response, accessDeniedException) ->
                    writeSecurityError(
                        response,
                        request,
                        HttpStatus.FORBIDDEN,
                        "Bạn không có quyền thực hiện thao tác này",
                        jsonMapper
                    )
                )
            )
            .build();
    }

    private SecretKey resolveSecretKey() {
        String secret = appSecurityProperties.getSecurity().getJwt().getSecret();
        if (!StringUtils.hasText(secret)) {
            throw new IllegalStateException(
                "Thiếu khóa bí mật JWT (app.security.jwt.secret / JWT_SECRET)."
            );
        }
        if (secret.startsWith(PLACEHOLDER_PREFIX)) {
            throw new IllegalStateException(
                "Khóa bí mật JWT đang dùng giá trị mẫu CHANGE_ME, vui lòng thay bằng khóa bí mật thực tế."
            );
        }
        byte[] secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (secretBytes.length < MIN_SECRET_BYTES) {
            throw new IllegalStateException(
                "Khóa bí mật JWT phải có độ dài tối thiểu 32 byte theo chuẩn UTF-8."
            );
        }
        return new SecretKeySpec(secretBytes, "HmacSHA256");
    }

    private void writeSecurityError(
        HttpServletResponse response,
        HttpServletRequest request,
        HttpStatus status,
        String message,
        JsonMapper jsonMapper
    ) throws IOException {
        ApiErrorResponse errorResponse = ApiErrorResponse.builder()
            .status(status.value())
            .error(status.getReasonPhrase())
            .message(message)
            .timestamp(LocalDateTime.now())
            .path(request.getRequestURI())
            .build();

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        jsonMapper.writeValue(response.getOutputStream(), errorResponse);
    }
}
