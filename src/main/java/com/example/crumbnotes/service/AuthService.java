package com.example.crumbnotes.service;

import com.example.crumbnotes.config.AppSecurityProperties;
import com.example.crumbnotes.config.SecurityConfig;
import com.example.crumbnotes.dto.request.LoginRequest;
import com.example.crumbnotes.dto.response.LoginResponse;
import com.example.crumbnotes.entity.AdminUser;
import com.example.crumbnotes.repository.AdminUserRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service xử lý xác thực đăng nhập quản trị viên và cấp phát JWT.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String INVALID_CREDENTIALS_MESSAGE =
        "Tên đăng nhập hoặc mật khẩu không đúng";

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final AppSecurityProperties appSecurityProperties;

    /**
     * Xác thực thông tin đăng nhập quản trị và trả về access token JWT.
     *
     * @param request thông tin tên đăng nhập và mật khẩu
     * @return đối tượng chứa token JWT và thời hạn hiệu lực
     */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String normalizedUsername = request.getUsername().trim();
        AdminUser admin = adminUserRepository.findByUsername(normalizedUsername)
            .orElseThrow(() -> new BadCredentialsException(INVALID_CREDENTIALS_MESSAGE));

        if (!admin.isEnabled() || !passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new BadCredentialsException(INVALID_CREDENTIALS_MESSAGE);
        }

        long expirationMinutes = appSecurityProperties.getSecurity().getJwt().getExpirationMinutes();
        Instant now = Instant.now();
        Instant expiresAt = now.plus(expirationMinutes, ChronoUnit.MINUTES);

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer(SecurityConfig.JWT_ISSUER)
            .issuedAt(now)
            .expiresAt(expiresAt)
            .subject(admin.getUsername())
            .claim("roles", List.of(admin.getRole()))
            .build();

        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();

        return LoginResponse.builder()
            .accessToken(token)
            .tokenType("Bearer")
            .expiresInSeconds(expirationMinutes * 60)
            .build();
    }
}
