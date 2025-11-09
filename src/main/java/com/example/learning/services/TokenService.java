package com.example.learning.services;

import com.example.learning.entities.RefreshToken;
import com.example.learning.entities.User;
import com.example.learning.repositories.RefreshTokenRepository;
import com.example.learning.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service @RequiredArgsConstructor
public class TokenService {
    private final JwtService jwt;
    private final RefreshTokenRepository refreshRepo;

    public record TokenPair(String accessToken, String refreshToken) {}

    public TokenPair createPairFor(User u) {
        String access = jwt.generateAccessToken(u.getEmail(),
                Map.of("uid", u.getId(), "role", u.getRole()==null? "USER" : u.getRole().name()));
        String refresh = jwt.generateRefreshToken(u.getEmail());
        var saved = RefreshToken.builder()
                .userId(u.getId())
                .token(refresh)
                .expiresAt(jwt.getExpiry(refresh).toInstant())
                .revoked(false)
                .build();
        refreshRepo.save(saved);
        return new TokenPair(access, refresh);
    }

    public RefreshToken rotate(String oldToken, User u) {
        var current = refreshRepo.findByToken(oldToken).orElseThrow();
        if (current.isRevoked() || current.getExpiresAt().isBefore(Instant.now())) throw new IllegalStateException("Invalid refresh");
        current.setRevoked(true);
        refreshRepo.save(current);

        String newJwt = jwt.generateRefreshToken(u.getEmail());
        var next = RefreshToken.builder()
                .userId(u.getId()).token(newJwt)
                .expiresAt(jwt.getExpiry(newJwt).toInstant())
                .revoked(false).build();
        refreshRepo.save(next);
        current.setReplacedById(next.getId());
        refreshRepo.save(current);
        return next;
    }

    public void revoke(String token) {
        refreshRepo.findByToken(token).ifPresent(rt -> { rt.setRevoked(true); refreshRepo.save(rt); });
    }
}
