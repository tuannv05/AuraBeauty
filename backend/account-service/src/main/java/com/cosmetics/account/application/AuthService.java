package com.cosmetics.account.application;

import com.cosmetics.account.adapter.out.jwt.JwtTokenProvider;
import com.cosmetics.account.adapter.out.persistence.RefreshTokenRepository;
import com.cosmetics.account.adapter.out.persistence.ShopEntity;
import com.cosmetics.account.adapter.out.persistence.ShopRepository;
import com.cosmetics.account.adapter.out.persistence.UserEntity;
import com.cosmetics.account.adapter.out.persistence.UserRepository;
import com.cosmetics.account.application.dto.AuthResponse;
import com.cosmetics.account.application.dto.LoginRequest;
import com.cosmetics.account.application.dto.RegisterRequest;
import com.cosmetics.common.web.BusinessException;
import jakarta.enterprise.context.ApplicationScoped;
import org.springframework.security.crypto.password.PasswordEncoder;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class AuthService {
    private final UserRepository userRepository;
    private final ShopRepository shopRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(UserRepository userRepository,
                       ShopRepository shopRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.shopRepository = shopRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    private String hashToken(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            return Integer.toHexString(raw.hashCode());
        }
    }

    public Mono<AuthResponse> register(RegisterRequest request) {
        return userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .flatMap(existing -> Mono.<AuthResponse>error(
                        new BusinessException(409, "ACCOUNT_001", "Email đã tồn tại trong hệ thống")
                ))
                .switchIfEmpty(Mono.defer(() -> {
                    String hashed = passwordEncoder.encode(request.getPassword());
                    boolean isSeller = "SELLER".equalsIgnoreCase(request.getRole());
                    String rolesStr = isSeller ? "ROLE_SELLER,ROLE_BUYER" : "ROLE_BUYER";
                    UUID userId = UUID.randomUUID();

                    UserEntity user = new UserEntity(
                            userId,
                            request.getEmail().trim().toLowerCase(),
                            hashed,
                            request.getFullName().trim(),
                            request.getPhone() != null ? request.getPhone().trim() : "",
                            rolesStr,
                            "ACTIVE"
                    );

                    return userRepository.save(user)
                            .flatMap(savedUser -> {
                                List<String> roles = Arrays.stream(rolesStr.split(",")).toList();
                                String accessToken = tokenProvider.generateAccessToken(savedUser.getId(), savedUser.getEmail(), roles);
                                String refreshToken = tokenProvider.generateRefreshToken(savedUser.getId());
                                Instant exp = Instant.now().plus(7, ChronoUnit.DAYS);

                                Mono<Void> persistToken = refreshTokenRepository.saveToken(hashToken(refreshToken), savedUser.getId(), exp);
                                AuthResponse response = new AuthResponse(savedUser.getId(), savedUser.getEmail(), savedUser.getFullName(), roles, accessToken, refreshToken);

                                if (isSeller) {
                                    String sName = (request.getShopName() != null && !request.getShopName().isBlank())
                                            ? request.getShopName().trim()
                                            : "Gian Hàng " + savedUser.getFullName();
                                    ShopEntity shop = new ShopEntity(
                                            UUID.randomUUID(),
                                            savedUser.getId(),
                                            sName,
                                            "Gian hàng mỹ phẩm đăng ký mới",
                                            "PENDING",
                                            "DKKD-" + Math.floor(100000 + Math.random() * 900000)
                                    );
                                    return shopRepository.save(shop)
                                            .then(persistToken)
                                            .thenReturn(response);
                                }

                                return persistToken.thenReturn(response);
                            });
                }));
    }

    public Mono<AuthResponse> login(LoginRequest request) {
        return userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .switchIfEmpty(Mono.error(new BusinessException(401, "AUTH_001", "Email hoặc mật khẩu không chính xác")))
                .flatMap(user -> {
                    if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
                        return Mono.error(new BusinessException(401, "AUTH_001", "Email hoặc mật khẩu không chính xác"));
                    }
                    List<String> roles = Arrays.stream(user.getRoles().split(","))
                            .map(String::trim)
                            .toList();
                    String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), roles);
                    String refreshToken = tokenProvider.generateRefreshToken(user.getId());
                    Instant exp = Instant.now().plus(7, ChronoUnit.DAYS);
                    return refreshTokenRepository.saveToken(hashToken(refreshToken), user.getId(), exp)
                            .thenReturn(new AuthResponse(user.getId(), user.getEmail(), user.getFullName(), roles, accessToken, refreshToken));
                });
    }

    public Mono<AuthResponse> refreshToken(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank() || !tokenProvider.validateToken(refreshToken)) {
            return Mono.error(new BusinessException(401, "AUTH_002", "Refresh token không hợp lệ hoặc đã hết hạn"));
        }
        UUID userId = tokenProvider.getUserId(refreshToken);
        String oldHash = hashToken(refreshToken);

        return refreshTokenRepository.isActive(oldHash)
                .flatMap(active -> {
                    if (!Boolean.TRUE.equals(active)) {
                        // Reuse or revoked token detected: invalidate all user sessions for security
                        return refreshTokenRepository.revokeAllForUser(userId)
                                .then(Mono.error(new BusinessException(401, "AUTH_002", "Refresh token đã bị thu hồi hoặc sử dụng lại")));
                    }
                    return refreshTokenRepository.revokeToken(oldHash)
                            .then(userRepository.findById(userId))
                            .switchIfEmpty(Mono.error(new BusinessException(401, "AUTH_003", "Người dùng không tồn tại")))
                            .flatMap(user -> {
                                List<String> roles = Arrays.stream(user.getRoles().split(","))
                                        .map(String::trim)
                                        .toList();
                                String newAccessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), roles);
                                String newRefreshToken = tokenProvider.generateRefreshToken(user.getId());
                                Instant exp = Instant.now().plus(7, ChronoUnit.DAYS);
                                return refreshTokenRepository.saveToken(hashToken(newRefreshToken), user.getId(), exp)
                                        .thenReturn(new AuthResponse(user.getId(), user.getEmail(), user.getFullName(), roles, newAccessToken, newRefreshToken));
                            });
                });
    }

    public Mono<Void> logout(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return Mono.empty();
        }
        return refreshTokenRepository.revokeToken(hashToken(refreshToken));
    }
}
