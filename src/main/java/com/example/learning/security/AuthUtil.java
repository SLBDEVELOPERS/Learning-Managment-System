package com.example.learning.security;

import com.example.learning.dto.enums.Role;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

public final class AuthUtil {
//    private AuthUtil() {}
//
//    public static User currentUser(HttpSession session, UserRepository users) {
//        Object uid = session.getAttribute("uid");
//        if (uid == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not logged in");
//        return users.findById(Long.valueOf(uid.toString()))
//                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
//    }
//
//    public static void requireRole(User u, Role... allowed) {
//        for (Role r : allowed) if (u.getRole() == r) return;
//        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Forbidden for role " + u.getRole());
//    }
//
//    public static boolean isAdmin(User u) { return u.getRole() == Role.ADMIN; }
//    public static boolean isTeacher(User u) { return u.getRole() == Role.TEACHER; }
//    public static boolean isStudent(User u) { return u.getRole() == Role.STUDENT; }

    private AuthUtil() {}

    public static User currentUser(UserRepository users) {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a == null || a.getName() == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        return users.findByEmail(a.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    public static void requireRole(User me, com.example.learning.dto.enums.Role... roles) {
        String r = me.getRole() == null ? "USER" : me.getRole().name();
        for (var allowed : roles) if (r.equals(allowed.name())) return;
        throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }

    public static boolean isTeacher(User u){ return u.getRole()!=null && u.getRole().name().equals("TEACHER"); }
    public static boolean isStudent(User u){ return u.getRole()!=null && u.getRole().name().equals("STUDENT"); }
}
