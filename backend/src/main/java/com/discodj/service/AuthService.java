package com.discodj.service;

import com.discodj.dto.auth.LoginRequest;
import com.discodj.dto.auth.LoginResponse;
import com.discodj.dto.auth.RefreshTokenRequest;
import com.discodj.dto.auth.RegisterRequest;

public interface AuthService {
    LoginResponse login(LoginRequest request);
    LoginResponse register(RegisterRequest request);
    LoginResponse refreshToken(RefreshTokenRequest request);
}
