package com.example.crumbnotes.exception;

/**
 * Ngoại lệ được ném ra khi yêu cầu vi phạm quy tắc nghiệp vụ hoặc dữ liệu đầu vào không hợp lệ.
 */
public class BadRequestException extends RuntimeException {

    /**
     * Khởi tạo ngoại lệ với thông điệp mô tả lỗi.
     *
     * @param message thông điệp mô tả chi tiết lỗi
     */
    public BadRequestException(String message) {
        super(message);
    }
}
