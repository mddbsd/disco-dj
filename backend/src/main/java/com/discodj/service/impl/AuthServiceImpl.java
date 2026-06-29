package com.discodj.service.impl;

import com.discodj.dto.auth.*;
import com.discodj.exception.BadRequestException;
import com.discodj.exception.UnauthorizedException;
import com.discodj.model.Rol;
import com.discodj.model.Usuario;
import com.discodj.repository.UsuarioRepository;
import com.discodj.security.JwtTokenProvider;
import com.discodj.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    @Override
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );

            // Buscar el usuario real desde la BD usando el email autenticado
            String email = authentication.getName();
            Usuario usuario = usuarioRepository.findByEmail(email)
                    .orElseThrow(() -> new UnauthorizedException("Usuario no encontrado"));

            if (!usuario.getActivo()) {
                throw new UnauthorizedException("Usuario desactivado");
            }

            String token = jwtTokenProvider.generateAccessToken(usuario);
            String refreshToken = jwtTokenProvider.generateRefreshToken(usuario);

            return buildLoginResponse(usuario, token, refreshToken);
        } catch (BadCredentialsException e) {
            throw new UnauthorizedException("Email o contraseña incorrectos");
        }
    }

    @Override
    @Transactional
    public LoginResponse register(RegisterRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("El email ya está registrado");
        }

        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("El username ya está en uso");
        }

        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setEmail(request.getEmail());
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setNombre(request.getNombre());
        usuario.setApellido(request.getApellido());
        usuario.setRol(Rol.CLIENTE);
        usuario.setActivo(true);

        usuario = usuarioRepository.save(usuario);

        String token = jwtTokenProvider.generateAccessToken(usuario);
        String refreshToken = jwtTokenProvider.generateRefreshToken(usuario);

        return buildLoginResponse(usuario, token, refreshToken);
    }

    @Override
    @Transactional(readOnly = true)
    public LoginResponse refreshToken(RefreshTokenRequest request) {
        if (!jwtTokenProvider.validateToken(request.getRefreshToken())) {
            throw new UnauthorizedException("Refresh token inválido o expirado");
        }

        String email = jwtTokenProvider.getEmailFromToken(request.getRefreshToken());
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Usuario no encontrado"));

        if (!usuario.getActivo()) {
            throw new UnauthorizedException("Usuario desactivado");
        }

        String newToken = jwtTokenProvider.generateAccessToken(usuario);
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(usuario);

        return buildLoginResponse(usuario, newToken, newRefreshToken);
    }

    private LoginResponse buildLoginResponse(Usuario usuario, String token, String refreshToken) {
        LoginResponse.UsuarioAuthResponse usuarioResponse = LoginResponse.UsuarioAuthResponse.builder()
                .id(usuario.getId())
                .nombre(usuario.getNombre() + " " + usuario.getApellido())
                .email(usuario.getEmail())
                .rol(usuario.getRol().name())
                .sucursalId(usuario.getSucursal() != null ? usuario.getSucursal().getId() : null)
                .build();

        return LoginResponse.builder()
                .token(token)
                .refreshToken(refreshToken)
                .usuario(usuarioResponse)
                .build();
    }
}
