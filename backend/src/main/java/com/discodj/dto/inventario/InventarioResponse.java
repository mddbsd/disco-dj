package com.discodj.dto.inventario;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventarioResponse {

    private Long id;
    private Long discoId;
    private String discoTitulo;
    private Long sucursalId;
    private String sucursalNombre;
    private Integer cantidad;
}
