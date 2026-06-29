package com.discodj.controller;

import com.discodj.dto.inventario.InventarioRequest;
import com.discodj.dto.inventario.InventarioResponse;
import com.discodj.service.InventarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventario")
@RequiredArgsConstructor
public class InventarioController {

    private final InventarioService inventarioService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DISQUERO')")
    public ResponseEntity<List<InventarioResponse>> consultar(
            @RequestParam(required = false) Long discoId,
            @RequestParam(required = false) Long sucursalId) {
        return ResponseEntity.ok(inventarioService.findByDiscoAndSucursal(discoId, sucursalId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DISQUERO')")
    public ResponseEntity<InventarioResponse> crearOActualizar(
            @Valid @RequestBody InventarioRequest request) {
        InventarioResponse response = inventarioService.createOrUpdate(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DISQUERO')")
    public ResponseEntity<InventarioResponse> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody InventarioRequest request) {
        return ResponseEntity.ok(inventarioService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        inventarioService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
