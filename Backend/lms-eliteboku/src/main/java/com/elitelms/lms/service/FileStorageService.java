package com.elitelms.lms.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;

public interface FileStorageService {
    /** Guarda en la carpeta raíz uploads/ y devuelve la ruta relativa (ej: "abc.jpg") */
    String store(MultipartFile file) throws IOException;

    /** Guarda en subfolder dentro de uploads (ej: "profiles" o "lectures/11") y devuelve ruta relativa (ej: "profiles/abc.jpg") */
    String store(MultipartFile file, String subfolder) throws IOException;

    /** Borra un fichero relativo (ej: "profiles/abc.jpg" o "abc.jpg") */
    void delete(String relativePath) throws IOException;

    /** Carga como Resource */
    Resource loadAsResource(String relativePath) throws IOException;

    /** Devuelve el Path absoluto de la carpeta uploads (para uso interno/tests) */
    Path getUploadsFolder();
}
