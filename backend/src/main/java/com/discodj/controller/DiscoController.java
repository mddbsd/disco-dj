package com.discodj.controller;

import com.discodj.dto.disco.DiscoRequest;
import com.discodj.dto.disco.DiscoResponse;
import com.discodj.service.DiscoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/discos")
@RequiredArgsConstructor
public class DiscoController {

    private final DiscoService discoService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DISQUERO')")
    public ResponseEntity<List<DiscoResponse>> listar(
            @RequestParam(required = false, defaultValue = "false") Boolean incluirInactivos) {
        return ResponseEntity.ok(discoService.findAll(incluirInactivos));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DISQUERO')")
    public ResponseEntity<DiscoResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(discoService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DISQUERO')")
    public ResponseEntity<DiscoResponse> crear(@Valid @RequestBody DiscoRequest request) {
        DiscoResponse response = discoService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DISQUERO')")
    public ResponseEntity<DiscoResponse> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody DiscoRequest request) {
        return ResponseEntity.ok(discoService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        discoService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
