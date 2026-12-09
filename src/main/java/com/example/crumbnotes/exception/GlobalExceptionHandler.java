package com.example.crumbnotes.exception;

import com.example.crumbnotes.dto.response.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/**
 * Bộ xử lý ngoại lệ tập trung cho toàn bộ REST API.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Xử lý trường hợp không tìm thấy tài nguyên được yêu cầu.
     *
     * @param ex ngoại lệ không tìm thấy tài nguyên
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 404
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNotFound(
        ResourceNotFoundException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request);
    }

    /**
     * Xử lý lỗi kiểm tra hợp lệ dữ liệu và ràng buộc tham số (bao gồm MethodArgumentNotValidException).
     *
     * @param ex ngoại lệ ràng buộc hoặc kiểm tra hợp lệ dữ liệu
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 400
     */
    @ExceptionHandler(BindException.class)
    public ResponseEntity<ApiErrorResponse> handleBindException(
        BindException ex,
        HttpServletRequest request
    ) {
        String message = ex.getBindingResult().getFieldErrors().stream()
            .map(this::formatFieldError)
            .collect(Collectors.joining("; "));

        if (!StringUtils.hasText(message)) {
            message = "Dữ liệu yêu cầu không hợp lệ";
        }
        return buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
    }

    /**
     * Xử lý lỗi kiểm tra hợp lệ tham số phương thức controller trong Spring Web.
     *
     * @param ex ngoại lệ kiểm tra hợp lệ tham số phương thức
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 400
     */
    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodValidation(
        HandlerMethodValidationException ex,
        HttpServletRequest request
    ) {
        String message = ex.getParameterValidationResults().stream()
            .flatMap(result -> result.getResolvableErrors().stream())
            .map(MessageSourceResolvable::getDefaultMessage)
            .filter(StringUtils::hasText)
            .collect(Collectors.joining("; "));

        if (!StringUtils.hasText(message)) {
            message = "Tham số yêu cầu không hợp lệ";
        }
        return buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
    }

    /**
     * Xử lý lỗi sai kiểu dữ liệu của tham số truyền vào (ví dụ giá trị enum không hợp lệ).
     *
     * @param ex ngoại lệ sai kiểu tham số
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 400
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErrorResponse> handleTypeMismatch(
        MethodArgumentTypeMismatchException ex,
        HttpServletRequest request
    ) {
        String message = "Giá trị không hợp lệ cho tham số '" + ex.getName() + "'";
        return buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
    }

    /**
     * Xử lý các ngoại lệ hệ thống chưa được phân loại cụ thể.
     *
     * @param ex ngoại lệ phát sinh
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 500 với thông điệp an toàn
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGenericException(
        Exception ex,
        HttpServletRequest request
    ) {
        log.error("Lỗi hệ thống không mong muốn tại {}: {}", request.getRequestURI(), ex.getMessage(), ex);
        return buildErrorResponse(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "Đã xảy ra lỗi hệ thống, vui lòng thử lại sau.",
            request
        );
    }

    private String formatFieldError(FieldError error) {
        if (error.isBindingFailure()) {
            return "Giá trị không hợp lệ cho tham số '" + error.getField() + "'";
        }
        return StringUtils.hasText(error.getDefaultMessage())
            ? error.getDefaultMessage()
            : "Giá trị không hợp lệ cho tham số '" + error.getField() + "'";
    }

    private ResponseEntity<ApiErrorResponse> buildErrorResponse(
        HttpStatus status,
        String message,
        HttpServletRequest request
    ) {
        ApiErrorResponse body = ApiErrorResponse.builder()
            .status(status.value())
            .error(status.getReasonPhrase())
            .message(message)
            .timestamp(LocalDateTime.now())
            .path(request.getRequestURI())
            .build();
        return ResponseEntity.status(status).body(body);
    }
}
