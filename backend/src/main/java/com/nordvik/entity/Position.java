package com.nordvik.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Entity
@Table(name = "position", uniqueConstraints = @UniqueConstraint(columnNames = {"fund_id", "ticker"}))
public class Position {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fund_id", nullable = false, length = 10)
    @Enumerated(EnumType.STRING)
    private FundType fundId;

    @Column(length = 6, nullable = false)
    private String ticker;

    @Column(nullable = false)
    private int quantity;

    @Column(name = "avg_cost", nullable = false, precision = 12, scale = 4)
    private BigDecimal avgCost;

    protected Position() {}

    public Position(FundType fundId, String ticker, int quantity, BigDecimal avgCost) {
        this.fundId = fundId;
        this.ticker = ticker;
        this.quantity = quantity;
        this.avgCost = avgCost;
    }

    public Long getId()        { return id; }
    public FundType getFundId(){ return fundId; }
    public String getTicker()  { return ticker; }
    public int getQuantity()   { return quantity; }
    public BigDecimal getAvgCost() { return avgCost; }

    public void addShares(int qty, BigDecimal price) {
        BigDecimal totalCost = avgCost.multiply(BigDecimal.valueOf(quantity))
                .add(price.multiply(BigDecimal.valueOf(qty)));
        this.quantity += qty;
        this.avgCost = totalCost.divide(BigDecimal.valueOf(this.quantity), 4, RoundingMode.HALF_UP);
    }

    public void removeShares(int qty) {
        this.quantity -= qty;
    }
}
