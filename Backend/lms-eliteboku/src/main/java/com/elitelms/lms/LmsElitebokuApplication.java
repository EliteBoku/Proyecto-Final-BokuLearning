package com.elitelms.lms;

import com.elitelms.lms.config.FileStorageProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(FileStorageProperties.class)
public class LmsElitebokuApplication {

	public static void main(String[] args) {
		SpringApplication.run(LmsElitebokuApplication.class, args);
	}

}
