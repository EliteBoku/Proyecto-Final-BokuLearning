package com.elitelms.lms.service.impl;

import com.elitelms.lms.config.FileStorageProperties;
import com.elitelms.lms.service.FileStorageServiceVideo;
import jakarta.annotation.PostConstruct;
import org.springframework.core.io.UrlResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;


import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageServiceVideoImpl implements FileStorageServiceVideo {
    private final Path rootLocation;

    public FileStorageServiceVideoImpl(FileStorageProperties props) {
        this.rootLocation = Paths.get(props.getUploadDir()).toAbsolutePath().normalize();
    }

    @PostConstruct
    public void init() throws IOException {
        Files.createDirectories(rootLocation);
    }

    @Override
    public String storeFile(MultipartFile file, String subfolder) throws IOException {
        if (file == null || file.isEmpty()) return null;
        String original = StringUtils.cleanPath(file.getOriginalFilename());
        String ext = "";
        int i = original.lastIndexOf('.');
        if (i > 0) ext = original.substring(i);
        String filename = UUID.randomUUID().toString() + ext;

        Path targetDir = (subfolder == null || subfolder.isBlank())
                ? rootLocation
                : rootLocation.resolve(subfolder);

        Files.createDirectories(targetDir);

        Path target = targetDir.resolve(filename);
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        // devolver ruta relativa para almacenarla en BD (ej: uploads/lectures/uuid.mp4)
        Path relative = rootLocation.getParent() == null ? target : rootLocation.relativize(target);
        // Para simplificar devolvemos el path desde el rootLocation:
        return rootLocation.relativize(target).toString().replace('\\', '/');
    }

    @Override
    public Resource loadAsResource(String filePath) throws MalformedURLException {
        Path file = rootLocation.resolve(filePath).normalize();
        Resource resource = new UrlResource(file.toUri());
        if (resource.exists() || resource.isReadable()) {
            return resource;
        }
        throw new MalformedURLException("File not found: " + filePath);
    }

    @Override
    public void delete(String filePath) throws IOException {
        Path file = rootLocation.resolve(filePath).normalize();
        Files.deleteIfExists(file);
    }
}
