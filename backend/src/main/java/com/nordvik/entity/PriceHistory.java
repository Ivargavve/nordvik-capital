package com.nordvik.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "price_history", indexes = {
        @Index(name = "idx_price_history_ticker_time", columnList = "ticker, simulated_timestamp")
})
public class PriceHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "price_history_seq")
    @SequenceGenerator(name = "price_history_seq", sequenceName = "price_history_seq", allocationSize = 50)
    private Long id;

    @Column(length = 6, nullable = false)
    private String ticker;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal price;

    @Column(name = "simulated_timestamp", nullable = false)
    private Instant simulatedTimestamp;

    @Column(name = "real_timestamp", nullable = false)
    private Instant realTimestamp;

    protected PriceHistory() {}

    public PriceHistory(String ticker, BigDecimal price, Instant simulatedTimestamp) {
        this.ticker = ticker;
        this.price = price;
        this.simulatedTimestamp = simulatedTimestamp;
        this.realTimestamp = Instant.now();
    }

    public Long getId() { return id; }
    public String getTicker() { return ticker; }
    public BigDecimal getPrice() { return price; }
    public Instant getSimulatedTimestamp() { return simulatedTimestamp; }
    public Instant getRealTimestamp() { return realTimestamp; }
}
