# Nordvik Capital

Browser-based hedge fund trading simulation. You are CIO of **Nordvik Capital**, managing three internal funds with strict legal mandates. Grow AUM, stay compliant, and outperform the NRDX30 benchmark index over 30 trading days.

Built to develop Spring Boot experience and real finance intuition. Every mechanic mirrors a real back-office or portfolio management concept.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 21, Spring Boot 3.4.x, Maven |
| Database | PostgreSQL 16 |
| Realtime | WebSocket (Spring) |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Charts | TradingView lightweight-charts |
| Local infra | OrbStack (Docker) |

---

## The Game

### Funds

You manage three funds with a combined starting AUM of **47,000,000 SEK**.

| Fund | Starting AUM | Key Constraints |
|------|-------------|-----------------|
| Growth Fund | 20,000,000 SEK | Min 70% equities, no FJRD or HAVN |
| Income Fund | 15,000,000 SEK | Max 40% equities, min 15% cash, no ARKT |
| Balanced Fund | 12,000,000 SEK | 40–70% equities, max 20% single stock |

### Stock Universe

8 fictional Nordic companies tracked in the **NRDX30** benchmark index.

| Ticker | Company | Sector | Volatility |
|--------|---------|--------|-----------|
| NTEK | NordTech AB | Technology | High |
| VKNG | Viking Logistics | Infrastructure | Low |
| FJRD | Fjord Energy | Utilities | Very Low |
| POLR | Polar Pharma | Healthcare | Very High |
| ARKT | Arctic Mining | Commodities | Very High |
| BALT | Baltic Bank | Financial | Medium |
| HAVN | Hamnen Real Estate | Property | Low |
| STLM | Stockholm Media | Consumer | Medium |

Stocks are unlocked progressively as your total AUM grows.

### Scoring (per day, cumulative over 30 days)

| Component | Weight |
|-----------|--------|
| Performance vs NRDX30 | 40% |
| Mandate compliance | 25% |
| Trade efficiency | 20% |
| Reconciliation | 15% |

### Time

1 real second = 1 simulated minute. One full trading day (08:00–17:00) = 8 real minutes.

---

## Running Locally

### Prerequisites

- Java 21
- Node 20+
- Docker (OrbStack or Docker Desktop)

### Start

```bash
# Start PostgreSQL
docker compose up -d

# Backend
cd backend
./mvnw spring-boot:run

# Frontend
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. Backend API at `http://localhost:8080`.

---

## Project Structure

```
nordvik-capital/
├── backend/                  Spring Boot application
│   └── src/main/java/com/nordvik/
│       ├── engine/           PriceEngine, BotTradingEngine
│       ├── controller/       REST endpoints
│       ├── websocket/        Price feed & trade blotter handlers
│       ├── entity/           JPA entities
│       └── config/           WebSocket config, data seeding
├── frontend/                 React + TypeScript SPA
│   └── src/
│       ├── components/       UI components (market, portfolio, blotter, trade)
│       ├── hooks/            usePriceFeed, useSimulatedClock, usePortfolioState
│       ├── services/         REST API client
│       └── types/            Shared TypeScript types
└── docker-compose.yml        PostgreSQL for local development
```
