package com.elitelms.lms.service.impl;

import com.elitelms.lms.service.FileStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.UrlResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageServiceImpl implements FileStorageService {

    private final Path uploadsDir;

    public FileStorageServiceImpl(@Value("${app.upload-dir:./uploads}") String uploadDir) throws IOException {
        this.uploadsDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        System.out.println(">>> FileStorageService uploadsDir = " + this.uploadsDir);
        if (!Files.exists(this.uploadsDir)) {
            Files.createDirectories(this.uploadsDir);
        }
    }

    @PostConstruct
    public void init() throws IOException {
        Files.createDirectories(uploadsDir);
    }

    @Override
    public String store(MultipartFile file) throws IOException {
        return store(file, null);
    }

    @Override
    public String store(MultipartFile file, String subfolder) throws IOException {
        if (file == null || file.isEmpty()) throw new IOException("File is empty");
        String original = StringUtils.cleanPath(file.getOriginalFilename());
        String ext = "";
        int i = original.lastIndexOf('.');
        if (i > 0) ext = original.substring(i);
        String filename = UUID.randomUUID().toString() + ext;

        Path targetDir = (subfolder == null || subfolder.isBlank()) ? uploadsDir : uploadsDir.resolve(subfolder);
        Files.createDirectories(targetDir);

        Path target = targetDir.resolve(filename).normalize();
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        // devolver ruta relativa respecto a uploadsDir (ej: "profiles/uuid.png" o "uuid.png")
        Path rel = uploadsDir.relativize(target);
        return rel.toString().replace('\\', '/');
    }

    @Override
    public void delete(String relativePath) throws IOException {
        if (relativePath == null || relativePath.isBlank()) return;
        Path file = uploadsDir.resolve(relativePath).normalize();
        Files.deleteIfExists(file);
    }

    @Override
    public Resource loadAsResource(String relativePath) throws IOException {
        Path file = uploadsDir.resolve(relativePath).normalize();
        Resource resource = new UrlResource(file.toUri());
        if (resource.exists() && resource.isReadable()) return resource;
        throw new MalformedURLException("File not found: " + relativePath);
    }

    @Override
    public Path getUploadsFolder() {
        return uploadsDir;
    }
}
