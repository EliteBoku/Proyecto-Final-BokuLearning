package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Detalle de una lección individual")
public class LecturaDTO {
    @Schema(example = "55")
    private Long id;

    @Schema(example = "Variables en Java")
    private String title;

    @Schema(description = "URL para reproducir video", example = "http://.../video.mp4")
    private String videoUrl;

    @Schema(description = "Si es true, se puede ver sin comprar", example = "true")
    private Boolean isFree;

    private String thumbnailUrl;
    private String videoPath;

    @Schema(description = "Si el usuario logueado ya vio esta clase", example = "false")
    private Boolean completed;
}