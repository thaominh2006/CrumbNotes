package com.example.crumbnotes.repository;

import com.example.crumbnotes.entity.AdminUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository truy xuất dữ liệu cho thực thể tài khoản quản trị viên.
 */
public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {

    /**
     * Tìm tài khoản quản trị theo tên đăng nhập.
     *
     * @param username tên đăng nhập cần tìm
     * @return tài khoản quản trị nếu tồn tại
     */
    Optional<AdminUser> findByUsername(String username);
}
