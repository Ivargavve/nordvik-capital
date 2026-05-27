package com.nordvik.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "fund")
public class Fund {

    @Id
    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private FundType id;

    @Column(nullable = false)
    private String name;

    @Column(name = "starting_aum", nullable = false, precision = 15, scale = 2)
    private BigDecimal startingAum;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal cash;

    protected Fund() {}

    public Fund(FundType id, String name, BigDecimal startingAum, BigDecimal cash) {
        this.id = id;
        this.name = name;
        this.startingAum = startingAum;
        this.cash = cash;
    }

    public FundType getId()           { return id; }
    public String getName()           { return name; }
    public BigDecimal getStartingAum(){ return startingAum; }
    public BigDecimal getCash()       { return cash; }

    public void setCash(BigDecimal cash) { this.cash = cash; }

    public void addCash(BigDecimal amount) {
        this.cash = this.cash.add(amount);
    }

    public void deductCash(BigDecimal amount) {
        this.cash = this.cash.subtract(amount);
    }
}
