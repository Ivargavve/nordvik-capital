package com.nordvik.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "trade")
public class Trade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "fund_id", length = 10)
    private FundType fundId;

    @Column(length = 6, nullable = false)
    private String ticker;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TradeDirection direction;

    @Column(nullable = false)
    private int quantity;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal price;

    @Column(name = "limit_price", precision = 12, scale = 4)
    private BigDecimal limitPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TradeStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "order_type", nullable = false)
    private OrderType orderType;

    @Column(nullable = false)
    private String actor;

    @Enumerated(EnumType.STRING)
    @Column(name = "actor_type", nullable = false)
    private ActorType actorType;

    @Column(name = "sim_time", length = 5)
    private String simTime;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected Trade() {}

    public Trade(FundType fundId, String ticker, TradeDirection direction, int quantity,
                 BigDecimal price, BigDecimal limitPrice, TradeStatus status,
                 OrderType orderType, String actor, ActorType actorType, String simTime) {
        this.fundId = fundId;
        this.ticker = ticker;
        this.direction = direction;
        this.quantity = quantity;
        this.price = price;
        this.limitPrice = limitPrice;
        this.status = status;
        this.orderType = orderType;
        this.actor = actor;
        this.actorType = actorType;
        this.simTime = simTime;
        this.createdAt = Instant.now();
    }

    public Long getId()              { return id; }
    public FundType getFundId()      { return fundId; }
    public String getTicker()        { return ticker; }
    public TradeDirection getDirection() { return direction; }
    public int getQuantity()         { return quantity; }
    public BigDecimal getPrice()     { return price; }
    public BigDecimal getLimitPrice(){ return limitPrice; }
    public TradeStatus getStatus()   { return status; }
    public OrderType getOrderType()  { return orderType; }
    public String getActor()         { return actor; }
    public ActorType getActorType()  { return actorType; }
    public String getSimTime()       { return simTime; }
    public Instant getCreatedAt()    { return createdAt; }

    public void setStatus(TradeStatus status) { this.status = status; }
    public void setPrice(BigDecimal price)    { this.price = price; }
}
