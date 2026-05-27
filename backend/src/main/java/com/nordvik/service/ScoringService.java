package com.nordvik.service;

import com.nordvik.entity.*;
import com.nordvik.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class ScoringService {

    private final DailyScoreRepository scoreRepo;
    private final FundRepository fundRepo;
    private final PositionRepository positionRepo;
    private final StockRepository stockRepo;
    private final TradeRepository tradeRepo;
    private final ComplianceService complianceService;
    private final GameStateRepository gameStateRepo;

    public ScoringService(DailyScoreRepository scoreRepo, FundRepository fundRepo,
                          PositionRepository positionRepo, StockRepository stockRepo,
                          TradeRepository tradeRepo, ComplianceService complianceService,
                          GameStateRepository gameStateRepo) {
        this.scoreRepo = scoreRepo;
        this.fundRepo = fundRepo;
        this.positionRepo = positionRepo;
        this.stockRepo = stockRepo;
        this.tradeRepo = tradeRepo;
        this.complianceService = complianceService;
        this.gameStateRepo = gameStateRepo;
    }

    public record ScoreDto(int day, int performancePts, int compliancePts, int efficiencyPts,
                           int reconciliationPts, int total, String label) {}

    @Transactional(readOnly = true)
    public ScoreDto getLatestScore() {
        int day = gameStateRepo.findById(1L).map(GameState::getCurrentDay).orElse(1);

        // Performance: compare total AUM return vs NRDX30
        double aumReturn = computeAumReturn();
        double nrdxReturn = computeNrdxReturn();
        double alphaPct = (aumReturn - nrdxReturn) * 100; // in percentage points
        int performancePts = (int) Math.round(alphaPct / 0.1 * 3); // ±3 per 0.1%
        performancePts = Math.max(-150, Math.min(150, performancePts));

        // Compliance: +50 per clean fund, -100 per breached fund
        int compliancePts = 0;
        for (FundType ft : FundType.values()) {
            if (fundRepo.existsById(ft)) {
                String status = complianceService.computeStatus(ft).status();
                if ("OK".equals(status)) compliancePts += 50;
                else if ("BREACH".equals(status)) compliancePts -= 100;
            }
        }

        // Efficiency: +15 per internal cross, -2 per external market order
        long crosses = tradeRepo.findAll().stream()
            .filter(t -> t.getActorType() == ActorType.PLAYER && t.getOrderType() == OrderType.INTERNAL_CROSS)
            .count();
        long externalOrders = tradeRepo.findAll().stream()
            .filter(t -> t.getActorType() == ActorType.PLAYER && t.getOrderType() == OrderType.MARKET && t.getStatus() == TradeStatus.FILLED)
            .count();
        int efficiencyPts = (int) (crosses * 15 - externalOrders * 2);

        // Reconciliation: +40 (all clean for now — reconciliation mini-game not yet implemented)
        int reconciliationPts = 40;

        int total = performancePts + compliancePts + efficiencyPts + reconciliationPts;
        String label = scoreLabel(total);

        return new ScoreDto(day, performancePts, compliancePts, efficiencyPts, reconciliationPts, total, label);
    }

    private double computeAumReturn() {
        List<Fund> funds = fundRepo.findAll();
        if (funds.isEmpty()) return 0.0;

        BigDecimal startingAum = funds.stream().map(Fund::getStartingAum).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal currentAum = computeTotalNav(funds);
        if (startingAum.compareTo(BigDecimal.ZERO) == 0) return 0.0;
        return currentAum.subtract(startingAum).divide(startingAum, 6, RoundingMode.HALF_UP).doubleValue();
    }

    private BigDecimal computeTotalNav(List<Fund> funds) {
        BigDecimal nav = BigDecimal.ZERO;
        for (Fund fund : funds) {
            nav = nav.add(fund.getCash());
            for (Position pos : positionRepo.findByFundId(fund.getId())) {
                BigDecimal price = stockRepo.findById(pos.getTicker())
                    .map(Stock::getCurrentPrice)
                    .orElse(pos.getAvgCost());
                nav = nav.add(price.multiply(BigDecimal.valueOf(pos.getQuantity())));
            }
        }
        return nav;
    }

    private double computeNrdxReturn() {
        List<Stock> stocks = stockRepo.findAll();
        if (stocks.isEmpty()) return 0.0;
        double totalStart = stocks.stream().mapToDouble(s -> s.getStartingPrice().doubleValue()).sum();
        double totalCurrent = stocks.stream().mapToDouble(s -> s.getCurrentPrice().doubleValue()).sum();
        return (totalCurrent - totalStart) / totalStart;
    }

    private String scoreLabel(int total) {
        if (total >= 150) return "EXCELLENT";
        if (total >= 100) return "GOOD";
        if (total >= 50)  return "AVERAGE";
        if (total >= 0)   return "POOR";
        return "CRITICAL";
    }
}
