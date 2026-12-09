package com.example.crumbnotes.exception;

/**
 * Ngoại lệ được ném ra khi không tìm thấy tài nguyên được yêu cầu.
 */
public class ResourceNotFoundException extends RuntimeException {

    /**
     * Khởi tạo ngoại lệ với thông điệp mô tả lỗi.
     *
     * @param message thông điệp mô tả chi tiết lỗi
     */
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
