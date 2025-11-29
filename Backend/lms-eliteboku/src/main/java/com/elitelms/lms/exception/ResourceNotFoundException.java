package com.elitelms.lms.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

// 1. @ResponseStatus: Le dice a Spring que cuando esta excepción ocurra,
// devuelva un error 404 (NOT_FOUND) al frontend, no un 500.
@ResponseStatus(value = HttpStatus.NOT_FOUND)
public class ResourceNotFoundException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    // 2. Constructor: Recibe el mensaje (ej: "Lectura no encontrada...")
    // y se lo pasa a la clase padre (RuntimeException)
    public ResourceNotFoundException(String message) {
        super(message);
    }
}