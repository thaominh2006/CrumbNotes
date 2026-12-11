package com.example.crumbnotes.exception;

import com.example.crumbnotes.dto.response.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.util.StringUtils;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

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
     * Xử lý trường hợp không tìm thấy đường dẫn hoặc tài nguyên tĩnh trên máy chủ.
     *
     * @param ex ngoại lệ không tìm thấy đường dẫn hoặc tài nguyên
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 404
     */
    @ExceptionHandler({NoResourceFoundException.class, NoHandlerFoundException.class})
    public ResponseEntity<ApiErrorResponse> handleNoResourceFound(
        Exception ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(
            HttpStatus.NOT_FOUND,
            "Không tìm thấy tài nguyên yêu cầu",
            request
        );
    }

    /**
     * Xử lý lỗi xung đột dữ liệu nghiệp vụ (ví dụ trùng slug hoặc danh mục đang được sử dụng).
     *
     * @param ex ngoại lệ xung đột dữ liệu
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 409
     */
    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ApiErrorResponse> handleConflict(
        ConflictException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(HttpStatus.CONFLICT, ex.getMessage(), request);
    }

    /**
     * Xử lý lỗi vi phạm ràng buộc toàn vẹn dữ liệu ở tầng cơ sở dữ liệu.
     *
     * @param ex ngoại lệ vi phạm toàn vẹn dữ liệu
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 409 với thông điệp chung
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrityViolation(
        DataIntegrityViolationException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(
            HttpStatus.CONFLICT,
            "Dữ liệu bị trùng lặp hoặc xung đột với ràng buộc hiện có",
            request
        );
    }

    /**
     * Xử lý lỗi vi phạm quy tắc nghiệp vụ hoặc dữ liệu đầu vào không hợp lệ do ứng dụng kiểm tra.
     *
     * @param ex ngoại lệ yêu cầu không hợp lệ
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 400
     */
    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiErrorResponse> handleBadRequest(
        BadRequestException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(HttpStatus.BAD_REQUEST, ex.getMessage(), request);
    }

    /**
     * Xử lý lỗi thân yêu cầu không thể phân tích thành JSON hợp lệ hoặc sai định dạng dữ liệu.
     *
     * @param ex ngoại lệ đọc nội dung HTTP
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 400 không tiết lộ chi tiết parser
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleHttpMessageNotReadable(
        HttpMessageNotReadableException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(
            HttpStatus.BAD_REQUEST,
            "Nội dung yêu cầu không phải JSON hợp lệ hoặc sai định dạng",
            request
        );
    }

    /**
     * Xử lý lỗi thiếu tham số truy vấn bắt buộc.
     *
     * @param ex ngoại lệ thiếu tham số truy vấn
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 400 nêu tên tham số bị thiếu
     */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiErrorResponse> handleMissingRequestParameter(
        MissingServletRequestParameterException ex,
        HttpServletRequest request
    ) {
        String message = "Thiếu tham số bắt buộc '" + ex.getParameterName() + "'";
        return buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
    }

    /**
     * Xử lý lỗi thiếu phần tệp bắt buộc trong yêu cầu multipart.
     *
     * @param ex ngoại lệ thiếu phần multipart
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 400
     */
    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ApiErrorResponse> handleMissingRequestPart(
        MissingServletRequestPartException ex,
        HttpServletRequest request
    ) {
        String message = "Thiếu phần tệp bắt buộc '" + ex.getRequestPartName() + "'";
        return buildErrorResponse(HttpStatus.BAD_REQUEST, message, request);
    }

    /**
     * Xử lý lỗi phương thức HTTP không được hỗ trợ cho đường dẫn hiện tại.
     *
     * @param ex ngoại lệ phương thức không được hỗ trợ
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 405 kèm header Allow nếu có
     */
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodNotSupported(
        HttpRequestMethodNotSupportedException ex,
        HttpServletRequest request
    ) {
        ApiErrorResponse body = buildErrorBody(
            HttpStatus.METHOD_NOT_ALLOWED,
            "Phương thức HTTP không được hỗ trợ cho đường dẫn này",
            request
        );
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED)
            .headers(ex.getHeaders())
            .body(body);
    }

    /**
     * Xử lý lỗi kiểu nội dung (Content-Type) của yêu cầu không được hỗ trợ.
     *
     * @param ex ngoại lệ kiểu nội dung không được hỗ trợ
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 415
     */
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMediaTypeNotSupported(
        HttpMediaTypeNotSupportedException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(
            HttpStatus.UNSUPPORTED_MEDIA_TYPE,
            "Kiểu nội dung của yêu cầu không được hỗ trợ",
            request
        );
    }

    /**
     * Xử lý lỗi tệp tải lên vượt quá dung lượng cho phép.
     *
     * @param ex ngoại lệ vượt quá kích thước tải lên
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 413
     */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiErrorResponse> handleMaxUploadSize(
        MaxUploadSizeExceededException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(
            HttpStatus.CONTENT_TOO_LARGE,
            "Tệp ảnh vượt quá dung lượng cho phép (tối đa 5 MB)",
            request
        );
    }

    /**
     * Xử lý lỗi xác thực đăng nhập hoặc phiên làm việc chưa hợp lệ.
     *
     * @param ex ngoại lệ xác thực
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 401
     */
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiErrorResponse> handleAuthenticationException(
        AuthenticationException ex,
        HttpServletRequest request
    ) {
        String message = ex instanceof BadCredentialsException && StringUtils.hasText(ex.getMessage())
            ? ex.getMessage()
            : "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn";
        return buildErrorResponse(HttpStatus.UNAUTHORIZED, message, request);
    }

    /**
     * Xử lý lỗi không đủ quyền thực hiện thao tác.
     *
     * @param ex ngoại lệ từ chối truy cập
     * @param request yêu cầu HTTP hiện tại
     * @return phản hồi lỗi 403
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiErrorResponse> handleAccessDenied(
        AccessDeniedException ex,
        HttpServletRequest request
    ) {
        return buildErrorResponse(
            HttpStatus.FORBIDDEN,
            "Bạn không có quyền thực hiện thao tác này",
            request
        );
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
        return ResponseEntity.status(status).body(buildErrorBody(status, message, request));
    }

    private ApiErrorResponse buildErrorBody(
        HttpStatus status,
        String message,
        HttpServletRequest request
    ) {
        return ApiErrorResponse.builder()
            .status(status.value())
            .error(status.getReasonPhrase())
            .message(message)
            .timestamp(LocalDateTime.now())
            .path(request.getRequestURI())
            .build();
    }
}
