package com.discodj.config;

import com.discodj.model.*;
import com.discodj.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final SucursalRepository sucursalRepository;
    private final UsuarioRepository usuarioRepository;
    private final GeneroRepository generoRepository;
    private final ArtistaRepository artistaRepository;
    private final DiscoRepository discoRepository;
    private final InventarioRepository inventarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (sucursalRepository.count() > 0) {
            log.info("La base de datos ya tiene datos. Omitiendo seed.");
            return;
        }
        log.info("Iniciando seed de datos de prueba...");

        // 1. Sucursales
        Sucursal central = crearSucursal("Sucursal Central", "Av. Corrientes 1234, CABA", "011-4567-8901", "central@discodj.com");
        Sucursal norte = crearSucursal("Sucursal Norte", "Av. Cabildo 5678, CABA", "011-4789-0123", "norte@discodj.com");

        // 2. Géneros
        Genero rock = crearGenero("Rock", "Rock y sus subgéneros");
        Genero pop = crearGenero("Pop", "Música pop comercial");
        Genero jazz = crearGenero("Jazz", "Jazz, blues y soul");
        Genero electronica = crearGenero("Electrónica", "Música electrónica y dance");
        Genero clasica = crearGenero("Clásica", "Música clásica y orquestal");

        // 3. Artistas
        Artista beatles = crearArtista("The Beatles", "Banda de rock británica");
        Artista jackson = crearArtista("Michael Jackson", "Rey del pop");
        Artista queen = crearArtista("Queen", "Banda de rock británica");
        Artista pinkFloyd = crearArtista("Pink Floyd", "Banda de rock progresivo");
        Artista milesDavis = crearArtista("Miles Davis", "Trompetista de jazz");
        Artista daftPunk = crearArtista("Daft Punk", "Dúo de música electrónica");
        Artista beethoven = crearArtista("Ludwig van Beethoven", "Compositor clásico");

        // 4. Discos
        Disco abbeyRoad = crearDisco("Abbey Road", beatles, rock, 1969, new BigDecimal("29.99"), "https://upload.wikimedia.org/wikipedia/en/4/42/Beatles_-_Abbey_Road.jpg");
        Disco thriller = crearDisco("Thriller", jackson, pop, 1982, new BigDecimal("34.99"), "https://upload.wikimedia.org/wikipedia/en/5/55/Michael_Jackson_-_Thriller.png");
        Disco nightAtOpera = crearDisco("A Night at the Opera", queen, rock, 1975, new BigDecimal("27.99"), "https://upload.wikimedia.org/wikipedia/en/4/4d/Queen_A_Night_At_The_Opera.png");
        Disco darkSide = crearDisco("The Dark Side of the Moon", pinkFloyd, rock, 1973, new BigDecimal("31.99"), "https://upload.wikimedia.org/wikipedia/en/3/3b/Dark_Side_of_the_Moon.png");
        Disco kindOfBlue = crearDisco("Kind of Blue", milesDavis, jazz, 1959, new BigDecimal("25.99"), "https://upload.wikimedia.org/wikipedia/en/8/8e/MilesDavisKindofBlue.jpg");
        Disco ram = crearDisco("Random Access Memories", daftPunk, electronica, 2013, new BigDecimal("32.99"), "https://upload.wikimedia.org/wikipedia/en/a/a4/Random_Access_Memories.jpg");
        Disco sym5 = crearDisco("Symphony No. 5", beethoven, clasica, 1808, new BigDecimal("22.99"), null);
        Disco bad = crearDisco("Bad", jackson, pop, 1987, new BigDecimal("29.99"), "https://upload.wikimedia.org/wikipedia/en/5/51/Michael_Jackson_-_Bad.png");
        Disco wywh = crearDisco("Wish You Were Here", pinkFloyd, rock, 1975, new BigDecimal("30.99"), "https://upload.wikimedia.org/wikipedia/en/3/3a/Wish_You_Were_Here.png");

        // 5. Usuarios
        crearUsuario("admin", "admin@discodj.com", "Admin123456", "Admin", "Principal", Rol.ADMIN, null);
        crearUsuario("disquero1", "disquero@discodj.com", "Disquero123456", "Carlos", "Martínez", Rol.DISQUERO, central);
        crearUsuario("vendedor1", "vendedor@discodj.com", "Vendedor123456", "Ana", "López", Rol.VENDEDOR, central);
        crearUsuario("cliente1", "cliente@discodj.com", "Cliente123456", "Pedro", "González", Rol.CLIENTE, null);

        // 6. Inventario — Sucursal Central
        crearInventario(abbeyRoad, central, 10);
        crearInventario(thriller, central, 15);
        crearInventario(nightAtOpera, central, 8);
        crearInventario(darkSide, central, 12);
        crearInventario(kindOfBlue, central, 5);
        crearInventario(ram, central, 7);
        crearInventario(bad, central, 20);

        // 7. Inventario — Sucursal Norte
        crearInventario(abbeyRoad, norte, 5);
        crearInventario(thriller, norte, 8);
        crearInventario(darkSide, norte, 3);
        crearInventario(wywh, norte, 6);
        crearInventario(kindOfBlue, norte, 2);

        log.info("Seed completado exitosamente.");
    }

    // --- Métodos helpers ---

    private Sucursal crearSucursal(String nombre, String direccion, String telefono, String email) {
        Sucursal s = new Sucursal();
        s.setNombre(nombre);
        s.setDireccion(direccion);
        s.setTelefono(telefono);
        s.setEmail(email);
        s.setActivo(true);
        return sucursalRepository.save(s);
    }

    private Genero crearGenero(String nombre, String descripcion) {
        Genero g = new Genero();
        g.setNombre(nombre);
        g.setDescripcion(descripcion);
        g.setActivo(true);
        return generoRepository.save(g);
    }

    private Artista crearArtista(String nombre, String descripcion) {
        Artista a = new Artista();
        a.setNombre(nombre);
        a.setDescripcion(descripcion);
        a.setActivo(true);
        return artistaRepository.save(a);
    }

    private Disco crearDisco(String titulo, Artista artista, Genero genero, int anio, BigDecimal precio, String caratulaUrl) {
        Disco d = new Disco();
        d.setTitulo(titulo);
        d.setArtista(artista);
        d.setGenero(genero);
        d.setAnioLanzamiento(anio);
        d.setPrecioVenta(precio);
        d.setCaratulaUrl(caratulaUrl);
        d.setActivo(true);
        return discoRepository.save(d);
    }

    private void crearUsuario(String username, String email, String password, String nombre, String apellido, Rol rol, Sucursal sucursal) {
        Usuario u = new Usuario();
        u.setUsername(username);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(password));
        u.setNombre(nombre);
        u.setApellido(apellido);
        u.setRol(rol);
        u.setSucursal(sucursal);
        u.setActivo(true);
        usuarioRepository.save(u);
    }

    private void crearInventario(Disco disco, Sucursal sucursal, int cantidad) {
        Inventario i = new Inventario();
        i.setDisco(disco);
        i.setSucursal(sucursal);
        i.setCantidad(cantidad);
        inventarioRepository.save(i);
    }
}
