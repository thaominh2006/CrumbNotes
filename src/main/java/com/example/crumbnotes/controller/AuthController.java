package com.example.crumbnotes.controller;

import com.example.crumbnotes.dto.request.LoginRequest;
import com.example.crumbnotes.dto.response.LoginResponse;
import com.example.crumbnotes.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controller xử lý đăng nhập cho quản trị viên.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * Đăng nhập tài khoản quản trị và cấp phát JWT.
     *
     * @param request thông tin đăng nhập
     * @return phản hồi chứa access token JWT
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}
