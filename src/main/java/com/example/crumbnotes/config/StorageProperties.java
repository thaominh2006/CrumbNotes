package com.example.crumbnotes.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Thuộc tính cấu hình thư mục lưu trữ và URL công khai cho tệp tải lên.
 */
@Getter
@Setter
@ConfigurationProperties(prefix = "app.storage")
public class StorageProperties {

    private String uploadDir = "./uploads";

    private String publicBaseUrl = "http://localhost:8080";
}
