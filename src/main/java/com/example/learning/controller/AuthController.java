package com.example.learning.controller;

import com.example.learning.dto.*;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.AuthService;
import com.example.learning.services.TokenService;
import com.example.learning.util.Mapper;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {
    private final AuthService auth;
    private final UserRepository users;
    private final TokenService tokens;

    @PostMapping("/register")
    public UserDto register(@RequestBody RegisterRequest req){ return auth.register(req); }


    @PostMapping("/login")
    public ResponseEntity<UserDto> login(@RequestBody LoginRequest req, HttpServletResponse res){
        UserDto u = auth.verifyLogin(req);                         // you already have this
        User user = users.findById(u.getId()).orElseThrow();
        var pair = tokens.createPairFor(user);

        // HttpOnly refresh cookie (Android will keep it; sent automatically on /refresh)
        ResponseCookie refresh = ResponseCookie.from("refresh_token", pair.refreshToken())
                .httpOnly(true).secure(true).sameSite("None")
                .path("/api/auth")        // only sent to auth endpoints
                .maxAge(30L * 24L * 3600L)
                .build();
        res.addHeader("Set-Cookie", refresh.toString());

        // return access token in body (client stores securely)
        UserDto body = u;
        // Optionally wrap into a response object { user, accessToken }
        return ResponseEntity.ok()
                .header("X-Access-Token", pair.accessToken())
                .body(body);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(value="refresh_token", required=false) String refreshCookie,
                                     HttpServletResponse res){
        if (refreshCookie == null) return ResponseEntity.status(401).body("No refresh cookie");
        // validate + rotate
        String email;
        try { email = new com.example.learning.security.JwtService(null,0,0).getSubject(refreshCookie); }
        catch(Exception e){ return ResponseEntity.status(401).body("Invalid refresh"); }
        User user = users.findByEmail(email).orElseThrow();
        var next = tokens.rotate(refreshCookie, user);

        // issue new access token + set new refresh cookie
        var access = new com.example.learning.security.JwtService(null,0,0); // (inject JwtService normally if you prefer)
        ResponseCookie cookie = ResponseCookie.from("refresh_token", next.getToken())
                .httpOnly(true).secure(true).sameSite("None").path("/api/auth")
                .maxAge(java.time.Duration.between(java.time.Instant.now(), next.getExpiresAt()).getSeconds())
                .build();
        res.addHeader("Set-Cookie", cookie.toString());

        String newAccess = access.generateAccessToken(user.getEmail(),
                java.util.Map.of("uid", user.getId(), "role", user.getRole()==null? "USER" : user.getRole().name()));

        return ResponseEntity.ok(java.util.Map.of("accessToken", newAccess));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@CookieValue(value="refresh_token", required=false) String refreshCookie,
                                    HttpServletResponse res){
        if (refreshCookie != null) tokens.revoke(refreshCookie);
        // clear cookie
        ResponseCookie cleared = ResponseCookie.from("refresh_token", "")
                .httpOnly(true).secure(true).sameSite("None").path("/api/auth").maxAge(0).build();
        res.addHeader("Set-Cookie", cleared.toString());
        return ResponseEntity.ok().build();
    }

//    @PostMapping("/login")
//    public UserDto login(@RequestBody LoginRequest req, HttpSession session){
//        UserDto u = auth.verifyLogin(req);
//        session.setAttribute("uid", u.getId());
//        session.setAttribute("role", u.getRole().name());
//        return u;
//    }
//
//
//    @GetMapping("/me")
//    public UserDto me(HttpSession session){
//        Object uid = session.getAttribute("uid");
//        if (uid == null) throw new RuntimeException("Not logged in");
//        User user = users.findById(Long.valueOf(uid.toString())).orElseThrow();
//        return Mapper.toDto(user);
//    }
//
//
//    @PostMapping("/logout")
//    public void logout(HttpSession session){ session.invalidate(); }
}
