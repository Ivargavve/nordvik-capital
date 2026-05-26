# Nordvik Capital — Project Reference

## Stack

- **Backend:** Java 21, Spring Boot 3.4.x, Maven, PostgreSQL (OrbStack)
- **Frontend:** Vite, React, TypeScript, Tailwind CSS, shadcn/ui, TradingView lightweight-charts
- **Realtime:** WebSocket (Spring) for price feeds and trade blotter
- **Structure:** Monorepo — `backend/` + `frontend/` + `docker-compose.yml`

## Concept

Browser-based hedge fund trading simulation. You are CIO of **Nordvik Capital**, managing three internal funds with strict legal mandates. Grow AUM, stay compliant, outperform the NRDX30 benchmark index over 30 trading days.

Built to develop Spring Boot experience and real finance intuition. Every mechanic mirrors a real back-office or portfolio management concept (OMS trade lifecycle, mandate compliance, custodian reconciliation, mark-to-market NAV).

---

## The Stock Universe

8 fictional Nordic companies. Benchmark: **NRDX30** (equal-weighted average of all 8).

| Ticker | Company | Sector | Volatility | Starting Price |
|--------|---------|--------|------------|----------------|
| NTEK | NordTech AB | Technology | High | 142.50 SEK |
| VKNG | Viking Logistics | Infrastructure | Low | 89.20 SEK |
| FJRD | Fjord Energy | Utilities | Very Low | 45.10 SEK |
| POLR | Polar Pharma | Healthcare | Very High | 203.00 SEK |
| ARKT | Arctic Mining | Commodities | Very High | 67.80 SEK |
| BALT | Baltic Bank | Financial | Medium | 118.40 SEK |
| HAVN | Hamnen Real Estate | Property | Low | 312.00 SEK |
| STLM | Stockholm Media | Consumer | Medium | 54.30 SEK |

---

## Funds

**Total starting AUM: 47,000,000 SEK**

### Growth Fund (20,000,000 SEK)
- Min 70% equities, max 15% single stock, max 30% single sector, max 10% cash
- Cannot hold FJRD or HAVN

### Income Fund (15,000,000 SEK)
- Max 40% equities, min 20% in low-vol stocks (VKNG, FJRD, HAVN), max 5% high-vol (POLR, ARKT), min 15% cash
- Cannot hold ARKT

### Balanced Fund (12,000,000 SEK)
- 40–70% equities, max 20% single stock, max 25% single sector, min 10% cash

---

## Time Structure

- 1 real second = 1 simulated minute
- 1 real minute = 1 simulated hour
- 1 trading day (8 simulated hours, 08:00–17:00) = 8 real minutes
- Reconciliation phase: 17:00–17:30 sim = ~30 real seconds after close

---

## Progression (30 trading days)

| Days | Unlocks |
|------|---------|
| 1–5 | Growth + Income funds, 5 stocks, external trades only |
| 6–10 | Balanced Fund, all 8 stocks, internal cross trading |
| 11–15 | Limit orders, sector rotation events, dividends |
| 16–20 | Leverage (up to 20% NAV), capital calls |
| 21–25 | Earnings season, volatility spikes |
| 26–30 | Full complexity, quarter-end pressure |

---

## Price Engine

Every real second (= 1 sim minute):
```
newPrice = currentPrice × (1 + drift + shock + eventImpact)
drift     = +0.00005
shock     = gaussian(mean=0, std=volatilityTier)
eventImpact = 0 normally, nonzero when news event active
```

Volatility tiers: Very Low 0.001 · Low 0.002 · Medium 0.004 · High 0.007 · Very High 0.012

Sector correlation: 40% sector-wide movement + 60% stock-specific.
Price floor: 20% of starting price. Ceiling: 500% of starting price.

---

## Bot Traders (fire every 5 real seconds)

| Name in blotter | Strategy |
|-----------------|----------|
| Apex Momentum Fund | Buys >2% up / sells >2% down over last 10 ticks |
| Fjord Value Partners | Mean reversion — buys >5% below 50-tick MA, sells >5% above |
| Retail Flow | Random small trades (noise) |
| Northgate Arb Desk | Exploits internal cross reference prices >0.5% off market |

---

## Trade Types

| Type | Commission | Notes |
|------|-----------|-------|
| Market Order | 0.15% notional | Instant fill, slight slippage on large orders |
| Limit Order | 0% until filled | Expires EOD, cancellable |
| Internal Cross | 0% | Four-eyes approval (10s delay), ref price within 0.5% of market |
| Block & Allocate | 0.15% once | Unlocked day 11, split across multiple funds |

---

## Trade Status State Machine

```
PENDING → SUBMITTED → PARTIAL_FILL → FILLED
                   └→ REJECTED
                   └→ CANCELLED
```

---

## Compliance Engine (runs every 10 real seconds)

- Within 2% of limit → **YELLOW** warning
- Limit breached → **RED** breach
- Fine per minute of breach = Fund NAV × 0.0001%
- Three consecutive breach days → mandate tightened permanently

---

## Reconciliation (30 real seconds after close)

Break types: corporate action missed, partial fill mismatch, unexpected limit order trigger, rounding error.
Resolution: adjust internal records (if custodian right) or query custodian (takes time, may be wrong).

---

## Scoring (per day, cumulative over 30 days)

| Component | Weight | Key rules |
|-----------|--------|-----------|
| Performance | 40% | ±3 pts per 0.1% vs NRDX30 |
| Compliance | 25% | +50 clean day, −100 breach at close |
| Efficiency | 20% | +15 per internal cross, −2 per external trade |
| Reconciliation | 15% | +40 all resolved, −25 per unresolved break |

---

## Backend Package Structure

```
com.nordvik
├── engine        PriceEngine, BotTradingEngine, ComplianceEngine, MarketEventEngine
├── service       TradeService, PositionService, ReconciliationService, ScoringService, FundService
├── entity        Trade, Fund, Position, Stock, PriceHistory, NewsEvent, AuditLog, DailyScore
├── websocket     PriceFeedHandler, TradeFeedHandler
└── controller    TradeController, FundController, GameController
```

## Frontend Structure

```
src/
├── components/   MarketOverview, Portfolio, TradePanel, TradeBlotter,
│                 InternalCross, ComplianceMonitor, Reconciliation, DaySummary
├── hooks/        usePriceFeed.ts, useTradeFeed.ts
└── services/     api.ts
```

## Key DB Tables

```sql
stock (ticker, name, sector, volatility, current_price)
fund (id, name, type, nav, cash)
position (fund_id, ticker, quantity, avg_cost)
trade (id, fund_id, ticker, direction, quantity, price, status, type, created_at)
price_history (ticker, price, simulated_timestamp)
news_event (id, headline, affected_ticker, impact_pct, clarity, fired_at)
audit_log (trade_id, old_status, new_status, changed_by, changed_at)
daily_score (day, performance_pts, compliance_pts, efficiency_pts, reconciliation_pts)
```

---

## Build Order

1. Price engine + WebSocket + basic React chart ← **start here**
2. Stock universe + fund setup — data model, portfolio dashboard
3. External trade flow — buy/sell, positions, P&L
4. Bot traders
5. Compliance engine
6. Internal cross flow
7. News events
8. Reconciliation mini-game
9. Scoring system
10. Progression/unlocks
11. Polish

---

## Finance Concepts Modelled

| Mechanic | Real concept |
|----------|-------------|
| Fund mandates + compliance | Regulatory investment mandates, fiduciary duty |
| Internal cross trading | Cross trades, settlement efficiency |
| Four-eyes approval | Segregation of duties, operational controls |
| Commission on external trades | Transaction cost analysis (TCA) |
| Reference price on crosses | Arm's length pricing, fair value |
| Reconciliation breaks | Back-office ops, custodian reconciliation |
| Mark-to-market NAV | Daily portfolio valuation |
| Leverage + margin calls | Leveraged investing, counterparty risk |
| News events | Market information and price discovery |
| Bot liquidity | Market microstructure, institutional flow |
| Audit log | Regulatory reporting, trade surveillance |
