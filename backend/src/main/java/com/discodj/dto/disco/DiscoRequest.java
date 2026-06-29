package com.discodj.dto.disco;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class DiscoRequest {

    @NotBlank(message = "El título es obligatorio")
    private String titulo;

    @NotNull(message = "El artista es obligatorio")
    private Long artistaId;

    @NotNull(message = "El género es obligatorio")
    private Long generoId;

    private Integer anioLanzamiento;

    @NotNull(message = "El precio de venta es obligatorio")
    @Positive(message = "El precio debe ser positivo")
    private BigDecimal precioVenta;

    private String caratulaUrl;
}
