package com.hostelhub.entity;

public enum Role {
    SUPER_ADMIN,
    ADMIN,
    OWNER,
    ROOM_OWNER,
    WARDEN,
    STUDENT,
    USER;

    public static boolean isAdmin(String role) {
        return "ADMIN".equalsIgnoreCase(role) || "SUPER_ADMIN".equalsIgnoreCase(role);
    }

    public static boolean isOwner(String role) {
        return "OWNER".equalsIgnoreCase(role) || "ROOM_OWNER".equalsIgnoreCase(role);
    }

    public static boolean isRegularUser(String role) {
        return "USER".equalsIgnoreCase(role) || "STUDENT".equalsIgnoreCase(role);
    }
}
