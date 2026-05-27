package com.nordvik.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "stock")
public class Stock {

    @Id
    @Column(length = 6)
    private String ticker;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Sector sector;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VolatilityTier volatility;

    @Column(name = "starting_price", nullable = false, precision = 12, scale = 4)
    private BigDecimal startingPrice;

    @Column(name = "current_price", nullable = false, precision = 12, scale = 4)
    private BigDecimal currentPrice;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Stock() {}

    public Stock(String ticker, String name, Sector sector, VolatilityTier volatility, BigDecimal startingPrice) {
        this.ticker = ticker;
        this.name = name;
        this.sector = sector;
        this.volatility = volatility;
        this.startingPrice = startingPrice;
        this.currentPrice = startingPrice;
        this.updatedAt = Instant.now();
    }

    public String getTicker() { return ticker; }
    public String getName() { return name; }
    public Sector getSector() { return sector; }
    public VolatilityTier getVolatility() { return volatility; }
    public BigDecimal getStartingPrice() { return startingPrice; }
    public BigDecimal getCurrentPrice() { return currentPrice; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setCurrentPrice(BigDecimal currentPrice) {
        this.currentPrice = currentPrice;
        this.updatedAt = Instant.now();
    }

    public void resetToStartingPrice() {
        this.currentPrice = this.startingPrice;
        this.updatedAt = Instant.now();
    }
}
