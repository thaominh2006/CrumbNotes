package com.example.crumbnotes.exception;

/**
 * Ngoại lệ được ném ra khi dữ liệu bị xung đột hoặc trùng lặp với tài nguyên đã có.
 */
public class ConflictException extends RuntimeException {

    /**
     * Khởi tạo ngoại lệ xung đột với thông điệp mô tả lỗi.
     *
     * @param message thông điệp mô tả chi tiết lỗi
     */
    public ConflictException(String message) {
        super(message);
    }
}
