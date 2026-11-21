package com.hostelhub.entity;

public enum OccupancyType {
    P1("1P", 1),
    P2("2P", 2),
    P3("3P", 3),
    P4("4P", 4);

    private final String label;
    private final int defaultCapacity;

    OccupancyType(String label, int defaultCapacity) {
        this.label = label;
        this.defaultCapacity = defaultCapacity;
    }

    public String getLabel() {
        return label;
    }

    public int getDefaultCapacity() {
        return defaultCapacity;
    }

    public static OccupancyType fromString(String text) {
        if (text == null || text.isBlank()) {
            return P2;
        }
        String normalized = text.trim().toUpperCase();
        for (OccupancyType type : values()) {
            if (type.name().equalsIgnoreCase(normalized) || type.label.equalsIgnoreCase(normalized)) {
                return type;
            }
        }
        return P2;
    }
}