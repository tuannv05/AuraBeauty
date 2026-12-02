package com.cosmetics.account.adapter.in.web;

import com.cosmetics.account.adapter.out.jwt.JwtTokenProvider;
import com.cosmetics.account.application.UserService;
import com.cosmetics.account.application.dto.UserProfileDto;
import com.cosmetics.common.web.BusinessException;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Mono;

@ApplicationScoped
public class AccountIdentity {
    private final JwtTokenProvider tokens;
    private final UserService users;

    public AccountIdentity(JwtTokenProvider tokens, UserService users) {
        this.tokens = tokens;
        this.users = users;
    }

    public Mono<UserProfileDto> profile(String auth) {
        if (auth == null || !auth.startsWith("Bearer ") || !tokens.validateToken(auth.substring(7))) {
            return Mono.error(new BusinessException(401, "AUTH_REQUIRED", "Yêu cầu đăng nhập bằng access token"));
        }
        var claims = tokens.getClaims(auth.substring(7));
        if (!"ACCESS".equals(claims.get("type"))) {
            return Mono.error(new BusinessException(401, "AUTH_REQUIRED", "Yêu cầu access token"));
        }
        return users.getProfile(tokens.getUserId(auth.substring(7)))
                .onErrorMap(error -> error instanceof BusinessException business && business.getStatusCode() == 404,
                        error -> new BusinessException(401, "AUTH_REQUIRED", "Tài khoản không tồn tại"))
                .flatMap(profile -> "ACTIVE".equals(profile.getStatus()) ? Mono.just(profile)
                        : Mono.error(new BusinessException(403, "ACCOUNT_DISABLED", "Tài khoản đã bị vô hiệu hóa")));
    }

    public Mono<UserProfileDto> admin(String auth) {
        return profile(auth).flatMap(profile -> profile.getRoles().contains("ROLE_ADMIN") ? Mono.just(profile)
                : Mono.error(new BusinessException(403, "FORBIDDEN", "Yêu cầu quyền quản trị")));
    }
}
