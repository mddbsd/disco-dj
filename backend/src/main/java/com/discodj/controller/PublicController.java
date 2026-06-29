package com.discodj.controller;

import com.discodj.dto.artista.ArtistaResponse;
import com.discodj.dto.disco.DiscoResponse;
import com.discodj.dto.genero.GeneroResponse;
import com.discodj.dto.sucursal.SucursalResponse;
import com.discodj.service.ArtistaService;
import com.discodj.service.DiscoService;
import com.discodj.service.GeneroService;
import com.discodj.service.SucursalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final DiscoService discoService;
    private final SucursalService sucursalService;
    private final ArtistaService artistaService;
    private final GeneroService generoService;

    @GetMapping("/discos")
    public ResponseEntity<List<DiscoResponse>> listarDiscos(
            @RequestParam(required = false) Long generoId,
            @RequestParam(required = false) Long artistaId,
            @RequestParam(required = false) String search) {
        List<DiscoResponse> discos = discoService.buscarActivos(generoId, artistaId, search);
        return ResponseEntity.ok(discos);
    }

    @GetMapping("/discos/{id}")
    public ResponseEntity<DiscoResponse> detalleDisco(@PathVariable Long id) {
        DiscoResponse response = discoService.findById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/sucursales")
    public ResponseEntity<List<SucursalResponse>> listarSucursales() {
        List<SucursalResponse> sucursales = sucursalService.findAllActivas();
        return ResponseEntity.ok(sucursales);
    }

    @GetMapping("/artistas")
    public ResponseEntity<List<ArtistaResponse>> listarArtistas() {
        return ResponseEntity.ok(artistaService.findAllActivos());
    }

    @GetMapping("/generos")
    public ResponseEntity<List<GeneroResponse>> listarGeneros() {
        return ResponseEntity.ok(generoService.findAllActivos());
    }
}
