package com.example.crumbnotes.controller.admin;

import com.example.crumbnotes.dto.response.ImageUploadResponse;
import com.example.crumbnotes.service.ImageStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Controller xử lý tải lên hình ảnh cho trang quản trị.
 */
@RestController
@RequestMapping("/api/admin/images")
@RequiredArgsConstructor
public class AdminImageController {

    private final ImageStorageService imageStorageService;

    /**
     * Tải lên tệp ảnh (JPEG, PNG hoặc WebP, tối đa 5 MB) và trả về đường dẫn công khai.
     *
     * @param file tệp ảnh được gửi qua trường multipart "file"
     * @return phản hồi 201 chứa URL công khai của ảnh
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImageUploadResponse> upload(@RequestPart("file") MultipartFile file) {
        String url = imageStorageService.store(file);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ImageUploadResponse.builder().url(url).build());
    }
}
