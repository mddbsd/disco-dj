package com.discodj.dto.sucursal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SucursalResponse {

    private Long id;
    private String nombre;
    private String direccion;
    private String telefono;
    private String email;
    private Boolean activo;
}
