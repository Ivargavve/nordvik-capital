package com.nordvik.entity;

public enum VolatilityTier {
    VERY_LOW(0.001),
    LOW(0.002),
    MEDIUM(0.004),
    HIGH(0.007),
    VERY_HIGH(0.012);

    public final double stdDev;

    VolatilityTier(double stdDev) {
        this.stdDev = stdDev;
    }
}
