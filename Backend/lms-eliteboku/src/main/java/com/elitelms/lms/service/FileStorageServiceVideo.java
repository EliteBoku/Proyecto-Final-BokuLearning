package com.elitelms.lms.service;


import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface FileStorageServiceVideo {
    String storeFile(MultipartFile file, String subfolder) throws Exception; // devuelve path relativo
    Resource loadAsResource(String filePath) throws Exception;
    void delete(String filePath) throws Exception;
}
