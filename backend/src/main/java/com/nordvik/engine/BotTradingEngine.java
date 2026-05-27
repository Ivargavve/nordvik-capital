package com.nordvik.engine;

import com.nordvik.entity.Stock;
import com.nordvik.entity.TradeDirection;
import com.nordvik.repository.PriceHistoryRepository;
import com.nordvik.repository.StockRepository;
import com.nordvik.service.TradeService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Component
public class BotTradingEngine {

    private final StockRepository stockRepo;
    private final PriceHistoryRepository historyRepo;
    private final TradeService tradeService;
    private final PriceEngine priceEngine;
    private final Random random = new Random();

    public BotTradingEngine(StockRepository stockRepo, PriceHistoryRepository historyRepo,
                            TradeService tradeService, PriceEngine priceEngine) {
        this.stockRepo = stockRepo;
        this.historyRepo = historyRepo;
        this.tradeService = tradeService;
        this.priceEngine = priceEngine;
    }

    /** Apex Momentum Fund — fires every ~7s, picks one qualifying stock at random */
    @Scheduled(fixedDelay = 7000, initialDelay = 2000)
    @Transactional
    public void apexTick() {
        List<Stock> stocks = shuffled(stockRepo.findAll());
        if (stocks.isEmpty()) return;
        String simTime = priceEngine.getSimTimeStr();

        for (Stock stock : stocks) {
            var history = historyRepo.findTop480ByTickerOrderBySimulatedTimestampAsc(stock.getTicker());
            if (history.size() < 10) continue;

            BigDecimal tenTicksAgo = history.get(history.size() - 10).getPrice();
            BigDecimal current = stock.getCurrentPrice();
            if (tenTicksAgo.compareTo(BigDecimal.ZERO) == 0) continue;

            double change = current.subtract(tenTicksAgo)
                .divide(tenTicksAgo, 6, RoundingMode.HALF_UP).doubleValue();

            if (change > 0.02 && random.nextDouble() < 0.6) {
                tradeService.submitBotTrade(stock.getTicker(), TradeDirection.BUY,
                    500 + random.nextInt(2000), current, "Apex Momentum Fund", simTime);
                return;
            } else if (change < -0.02 && random.nextDouble() < 0.6) {
                tradeService.submitBotTrade(stock.getTicker(), TradeDirection.SELL,
                    500 + random.nextInt(2000), current, "Apex Momentum Fund", simTime);
                return;
            }
        }
    }

    /** Fjord Value Partners — fires every ~11s, picks one qualifying stock at random */
    @Scheduled(fixedDelay = 11000, initialDelay = 4500)
    @Transactional
    public void fjordTick() {
        List<Stock> stocks = shuffled(stockRepo.findAll());
        if (stocks.isEmpty()) return;
        String simTime = priceEngine.getSimTimeStr();

        for (Stock stock : stocks) {
            var history = historyRepo.findTop480ByTickerOrderBySimulatedTimestampAsc(stock.getTicker());
            if (history.size() < 50) continue;

            List<BigDecimal> last50 = history.subList(history.size() - 50, history.size())
                .stream().map(h -> h.getPrice()).toList();
            BigDecimal ma = last50.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(50), 4, RoundingMode.HALF_UP);

            BigDecimal current = stock.getCurrentPrice();
            if (ma.compareTo(BigDecimal.ZERO) == 0) continue;

            double deviation = current.subtract(ma).divide(ma, 6, RoundingMode.HALF_UP).doubleValue();

            if (deviation < -0.05 && random.nextDouble() < 0.5) {
                tradeService.submitBotTrade(stock.getTicker(), TradeDirection.BUY,
                    300 + random.nextInt(1200), current, "Fjord Value Partners", simTime);
                return;
            } else if (deviation > 0.05 && random.nextDouble() < 0.5) {
                tradeService.submitBotTrade(stock.getTicker(), TradeDirection.SELL,
                    300 + random.nextInt(1200), current, "Fjord Value Partners", simTime);
                return;
            }
        }
    }

    /** Retail Flow — fires every ~4s with 70% probability */
    @Scheduled(fixedDelay = 4000, initialDelay = 1000)
    @Transactional
    public void retailTick() {
        if (random.nextDouble() > 0.7) return;
        List<Stock> stocks = stockRepo.findAll();
        if (stocks.isEmpty()) return;
        Stock stock = stocks.get(random.nextInt(stocks.size()));
        TradeDirection dir = random.nextBoolean() ? TradeDirection.BUY : TradeDirection.SELL;
        tradeService.submitBotTrade(stock.getTicker(), dir,
            50 + random.nextInt(400), stock.getCurrentPrice(), "Retail Flow", priceEngine.getSimTimeStr());
    }

    /** Northgate Arb Desk — fires every ~9s, picks one qualifying stock at random */
    @Scheduled(fixedDelay = 9000, initialDelay = 6000)
    @Transactional
    public void northgateTick() {
        List<Stock> stocks = shuffled(stockRepo.findAll());
        if (stocks.isEmpty()) return;
        String simTime = priceEngine.getSimTimeStr();

        for (Stock stock : stocks) {
            var history = historyRepo.findTop480ByTickerOrderBySimulatedTimestampAsc(stock.getTicker());
            if (history.size() < 5) continue;

            BigDecimal fiveTicks = history.get(history.size() - 5).getPrice();
            BigDecimal current = stock.getCurrentPrice();
            if (fiveTicks.compareTo(BigDecimal.ZERO) == 0) continue;

            double spread = Math.abs(current.subtract(fiveTicks)
                .divide(fiveTicks, 6, RoundingMode.HALF_UP).doubleValue());

            if (spread > 0.005 && random.nextDouble() < 0.4) {
                TradeDirection dir = current.compareTo(fiveTicks) > 0 ? TradeDirection.SELL : TradeDirection.BUY;
                tradeService.submitBotTrade(stock.getTicker(), dir,
                    200 + random.nextInt(800), current, "Northgate Arb Desk", simTime);
                return;
            }
        }
    }

    private List<Stock> shuffled(List<Stock> stocks) {
        List<Stock> copy = new ArrayList<>(stocks);
        Collections.shuffle(copy, random);
        return copy;
    }
}
