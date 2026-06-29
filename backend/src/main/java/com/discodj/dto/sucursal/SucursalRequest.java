package com.discodj.dto.sucursal;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SucursalRequest {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    private String direccion;

    private String telefono;

    private String email;
}
