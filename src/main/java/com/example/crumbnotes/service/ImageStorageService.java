package com.example.crumbnotes.service;

import com.example.crumbnotes.config.StorageProperties;
import com.example.crumbnotes.exception.BadRequestException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Service xử lý lưu trữ hình ảnh cho hệ thống trên đĩa cục bộ.
 */
@Service
@RequiredArgsConstructor
public class ImageStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024;

    private final StorageProperties storageProperties;

    /**
     * Kiểm tra tệp ảnh bằng magic bytes, lưu vào thư mục theo năm/tháng và trả về URL công khai.
     *
     * @param file tệp ảnh được tải lên
     * @return URL công khai để truy cập ảnh
     */
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Tệp ảnh tải lên không được để trống");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("Tệp ảnh vượt quá dung lượng cho phép (tối đa 5 MB)");
        }

        String extension = detectImageExtension(file);
        LocalDate today = LocalDate.now();
        String year = String.valueOf(today.getYear());
        String month = String.format("%02d", today.getMonthValue());
        String fileName = UUID.randomUUID() + extension;

        Path baseDir = Paths.get(storageProperties.getUploadDir())
            .toAbsolutePath()
            .normalize();
        Path targetDir = baseDir.resolve(year).resolve(month).normalize();
        Path targetFile = targetDir.resolve(fileName).normalize();

        if (!targetFile.startsWith(baseDir)) {
            throw new IllegalStateException("Đường dẫn lưu trữ tệp không hợp lệ");
        }

        try {
            Files.createDirectories(targetDir);
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetFile, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Không thể lưu tệp ảnh lên hệ thống", ex);
        }

        String baseUrl = storageProperties.getPublicBaseUrl().replaceAll("/+$", "");
        return baseUrl + "/uploads/" + year + "/" + month + "/" + fileName;
    }

    private String detectImageExtension(MultipartFile file) {
        byte[] header = new byte[12];
        int bytesRead;
        try (InputStream inputStream = file.getInputStream()) {
            bytesRead = inputStream.readNBytes(header, 0, header.length);
        } catch (IOException ex) {
            throw new IllegalStateException("Không thể đọc nội dung tệp ảnh", ex);
        }

        if (isJpeg(header, bytesRead)) {
            return ".jpg";
        }
        if (isPng(header, bytesRead)) {
            return ".png";
        }
        if (isWebp(header, bytesRead)) {
            return ".webp";
        }

        throw new BadRequestException("Chỉ hỗ trợ tệp ảnh định dạng JPEG, PNG hoặc WebP");
    }

    private boolean isJpeg(byte[] header, int length) {
        return length >= 3
            && (header[0] & 0xFF) == 0xFF
            && (header[1] & 0xFF) == 0xD8
            && (header[2] & 0xFF) == 0xFF;
    }

    private boolean isPng(byte[] header, int length) {
        return length >= 8
            && (header[0] & 0xFF) == 0x89
            && header[1] == 0x50
            && header[2] == 0x4E
            && header[3] == 0x47
            && header[4] == 0x0D
            && header[5] == 0x0A
            && header[6] == 0x1A
            && header[7] == 0x0A;
    }

    private boolean isWebp(byte[] header, int length) {
        return length >= 12
            && header[0] == 'R'
            && header[1] == 'I'
            && header[2] == 'F'
            && header[3] == 'F'
            && header[8] == 'W'
            && header[9] == 'E'
            && header[10] == 'B'
            && header[11] == 'P';
    }
}
