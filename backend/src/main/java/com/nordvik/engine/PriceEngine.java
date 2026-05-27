package com.nordvik.engine;

import com.nordvik.entity.PriceHistory;
import com.nordvik.entity.Sector;
import com.nordvik.entity.Stock;
import com.nordvik.repository.PriceHistoryRepository;
import com.nordvik.repository.StockRepository;
import com.nordvik.websocket.PriceFeedHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.*;

@Component
public class PriceEngine {

    private static final Logger log = LoggerFactory.getLogger(PriceEngine.class);

    private static final double DRIFT = 0.00025;
    private static final BigDecimal FLOOR_FACTOR = new BigDecimal("0.20");
    private static final BigDecimal CEILING_FACTOR = new BigDecimal("5.00");

    // 40% of each tick is sector-wide movement
    private static final double SECTOR_CORRELATION = 0.40;

    private final StockRepository stockRepo;
    private final PriceHistoryRepository historyRepo;
    private final PriceFeedHandler priceFeedHandler;
    private final Random random = new Random();

    // tracks simulated clock: starts at 08:00, advances 1 sim-minute per real second
    private int simulatedMinuteOfDay = 8 * 60; // 480 = 08:00

    public PriceEngine(StockRepository stockRepo,
                       PriceHistoryRepository historyRepo,
                       PriceFeedHandler priceFeedHandler) {
        this.stockRepo = stockRepo;
        this.historyRepo = historyRepo;
        this.priceFeedHandler = priceFeedHandler;
    }

    @Scheduled(fixedRate = 1000)
    @Transactional
    public void tick() {
        if (!isMarketOpen()) return;

        List<Stock> stocks = stockRepo.findAll();

        // Compute one sector shock per sector (the shared component)
        Map<Sector, Double> sectorShocks = new EnumMap<>(Sector.class);
        for (Sector sector : Sector.values()) {
            sectorShocks.put(sector, random.nextGaussian() * 0.004);
        }

        Instant simulatedNow = simulatedInstant();

        for (Stock stock : stocks) {
            double sectorShock = sectorShocks.get(stock.getSector());
            double stockShock = random.nextGaussian() * stock.getVolatility().stdDev;

            // Blend sector and stock-specific shock
            double combinedShock = SECTOR_CORRELATION * sectorShock
                    + (1 - SECTOR_CORRELATION) * stockShock;

            double multiplier = 1.0 + DRIFT + combinedShock;

            BigDecimal newPrice = stock.getCurrentPrice()
                    .multiply(BigDecimal.valueOf(multiplier))
                    .setScale(4, RoundingMode.HALF_UP);

            // Enforce floor and ceiling relative to starting price
            BigDecimal floor = stock.getStartingPrice().multiply(FLOOR_FACTOR);
            BigDecimal ceiling = stock.getStartingPrice().multiply(CEILING_FACTOR);
            newPrice = newPrice.max(floor).min(ceiling);

            stock.setCurrentPrice(newPrice);
            historyRepo.save(new PriceHistory(stock.getTicker(), newPrice, simulatedNow));
        }

        stockRepo.saveAll(stocks);
        priceFeedHandler.broadcastPrices(stocks);

        simulatedMinuteOfDay++;
        if (simulatedMinuteOfDay >= 17 * 60) {
            simulatedMinuteOfDay = 8 * 60; // reset for next day (placeholder until full day lifecycle)
        }
    }

    private boolean isMarketOpen() {
        return simulatedMinuteOfDay >= 8 * 60 && simulatedMinuteOfDay < 17 * 60;
    }

    private Instant simulatedInstant() {
        // Return a stable base + offset so the frontend can render a simulated clock
        long epochSecond = Instant.EPOCH.getEpochSecond() + (long) simulatedMinuteOfDay * 60;
        return Instant.ofEpochSecond(epochSecond);
    }

    public int getSimulatedMinuteOfDay() {
        return simulatedMinuteOfDay;
    }

    public String getSimTimeStr() {
        int h = simulatedMinuteOfDay / 60;
        int m = simulatedMinuteOfDay % 60;
        return String.format("%02d:%02d", h, m);
    }

    public void resetClock() {
        this.simulatedMinuteOfDay = 8 * 60;
    }
}
