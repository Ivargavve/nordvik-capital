package com.nordvik.service;

import com.nordvik.entity.*;
import com.nordvik.repository.FundRepository;
import com.nordvik.repository.PositionRepository;
import com.nordvik.repository.StockRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class ComplianceService {

    private static final Set<String> LOW_VOL_TICKERS = Set.of("VKNG", "FJRD", "HAVN");
    private static final Set<String> HIGH_VOL_TICKERS = Set.of("POLR", "ARKT");
    private static final double WARNING_MARGIN = 0.02; // within 2% of a limit

    private final FundRepository fundRepo;
    private final PositionRepository positionRepo;
    private final StockRepository stockRepo;

    public ComplianceService(FundRepository fundRepo, PositionRepository positionRepo, StockRepository stockRepo) {
        this.fundRepo = fundRepo;
        this.positionRepo = positionRepo;
        this.stockRepo = stockRepo;
    }

    public record ComplianceResult(String status, List<String> violations) {
        public static ComplianceResult ok() { return new ComplianceResult("OK", List.of()); }
    }

    /** Check if submitting a trade would breach any mandate. Returns OK, WARNING, or BREACH. */
    @Transactional(readOnly = true)
    public ComplianceResult checkTrade(FundType fundId, String ticker, TradeDirection direction, int quantity, BigDecimal execPrice) {
        Fund fund = fundRepo.findById(fundId).orElseThrow();
        List<Position> positions = positionRepo.findByFundId(fundId);
        Map<String, BigDecimal> prices = getCurrentPrices();

        // Simulate positions after trade
        Map<String, Integer> simQty = new HashMap<>();
        for (Position p : positions) simQty.put(p.getTicker(), p.getQuantity());

        if (direction == TradeDirection.BUY) {
            simQty.merge(ticker, quantity, Integer::sum);
        } else {
            int held = simQty.getOrDefault(ticker, 0);
            if (held < quantity) return new ComplianceResult("BREACH", List.of("Insufficient position to sell"));
            simQty.put(ticker, held - quantity);
            if (simQty.get(ticker) == 0) simQty.remove(ticker);
        }

        // Simulate cash after trade
        BigDecimal commission = direction == TradeDirection.BUY
            ? execPrice.multiply(BigDecimal.valueOf(quantity)).multiply(new BigDecimal("0.0015"))
            : BigDecimal.ZERO;
        BigDecimal cashDelta = direction == TradeDirection.BUY
            ? execPrice.multiply(BigDecimal.valueOf(quantity)).add(commission).negate()
            : execPrice.multiply(BigDecimal.valueOf(quantity));
        BigDecimal simCash = fund.getCash().add(cashDelta);

        if (simCash.compareTo(BigDecimal.ZERO) < 0) {
            return new ComplianceResult("BREACH", List.of("Insufficient cash"));
        }

        BigDecimal equityValue = simQty.entrySet().stream()
            .map(e -> prices.getOrDefault(e.getKey(), BigDecimal.ZERO).multiply(BigDecimal.valueOf(e.getValue())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal nav = simCash.add(equityValue);

        if (nav.compareTo(BigDecimal.ZERO) <= 0) return ComplianceResult.ok();

        List<String> violations = new ArrayList<>();
        String worstStatus = "OK";

        List<String> mandateViolations = checkMandateViolations(fundId, ticker, simQty, simCash, equityValue, nav, prices);

        for (String v : mandateViolations) {
            violations.add(v);
            worstStatus = "BREACH";
        }

        if (violations.isEmpty()) {
            List<String> warnings = checkMandateWarnings(fundId, ticker, simQty, simCash, equityValue, nav, prices);
            if (!warnings.isEmpty()) {
                violations.addAll(warnings);
                worstStatus = "WARNING";
            }
        }

        return new ComplianceResult(worstStatus, violations);
    }

    /** Compute current compliance status for a fund (no proposed trade). */
    @Transactional(readOnly = true)
    public ComplianceResult computeStatus(FundType fundId) {
        Fund fund = fundRepo.findById(fundId).orElseThrow();
        List<Position> positions = positionRepo.findByFundId(fundId);
        Map<String, BigDecimal> prices = getCurrentPrices();

        Map<String, Integer> qty = new HashMap<>();
        for (Position p : positions) qty.put(p.getTicker(), p.getQuantity());

        BigDecimal equityValue = qty.entrySet().stream()
            .map(e -> prices.getOrDefault(e.getKey(), BigDecimal.ZERO).multiply(BigDecimal.valueOf(e.getValue())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal nav = fund.getCash().add(equityValue);

        if (nav.compareTo(BigDecimal.ZERO) <= 0) return ComplianceResult.ok();

        List<String> violations = checkMandateViolations(fundId, null, qty, fund.getCash(), equityValue, nav, prices);
        if (!violations.isEmpty()) return new ComplianceResult("BREACH", violations);

        List<String> warnings = checkMandateWarnings(fundId, null, qty, fund.getCash(), equityValue, nav, prices);
        if (!warnings.isEmpty()) return new ComplianceResult("WARNING", warnings);

        return ComplianceResult.ok();
    }

    private List<String> checkMandateViolations(FundType fundId, String proposedTicker,
            Map<String, Integer> qty, BigDecimal cash, BigDecimal equityValue, BigDecimal nav,
            Map<String, BigDecimal> prices) {
        List<String> violations = new ArrayList<>();

        return switch (fundId) {
            case GROWTH -> {
                if (proposedTicker != null && (proposedTicker.equals("FJRD") || proposedTicker.equals("HAVN")))
                    violations.add("Growth Fund cannot hold FJRD or HAVN");
                if (qty.containsKey("FJRD") && qty.get("FJRD") > 0) violations.add("Growth Fund cannot hold FJRD");
                if (qty.containsKey("HAVN") && qty.get("HAVN") > 0) violations.add("Growth Fund cannot hold HAVN");
                checkPct("equity", equityValue, nav, 0.70, true, violations);
                checkMaxPerStock(qty, prices, nav, 0.15, violations);
                checkMaxPerSector(qty, prices, nav, 0.30, violations);
                yield violations;
            }
            case INCOME -> {
                if (proposedTicker != null && proposedTicker.equals("ARKT"))
                    violations.add("Income Fund cannot hold ARKT");
                if (qty.containsKey("ARKT") && qty.get("ARKT") > 0) violations.add("Income Fund cannot hold ARKT");
                checkPct("equity",  equityValue, nav, 0.40, false, violations);
                checkPct("cash",    cash,        nav, 0.15, true,  violations);
                BigDecimal lowVolValue = qty.entrySet().stream()
                    .filter(e -> LOW_VOL_TICKERS.contains(e.getKey()))
                    .map(e -> prices.getOrDefault(e.getKey(), BigDecimal.ZERO).multiply(BigDecimal.valueOf(e.getValue())))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
                checkPct("low-vol", lowVolValue, nav, 0.20, true, violations);
                yield violations;
            }
            case BALANCED -> {
                checkPct("equity", equityValue, nav, 0.40, true,  violations);
                checkPct("equity", equityValue, nav, 0.70, false, violations);
                checkPct("cash",   cash,        nav, 0.10, true,  violations);
                checkMaxPerStock(qty, prices, nav, 0.20, violations);
                checkMaxPerSector(qty, prices, nav, 0.25, violations);
                yield violations;
            }
        };
    }

    private List<String> checkMandateWarnings(FundType fundId, String proposedTicker,
            Map<String, Integer> qty, BigDecimal cash, BigDecimal equityValue, BigDecimal nav,
            Map<String, BigDecimal> prices) {
        List<String> warnings = new ArrayList<>();

        return switch (fundId) {
            case GROWTH -> {
                checkPctWarning("equity", equityValue, nav, 0.70, true, warnings);
                checkMaxPerStockWarning(qty, prices, nav, 0.15, warnings);
                checkMaxPerSectorWarning(qty, prices, nav, 0.30, warnings);
                yield warnings;
            }
            case INCOME -> {
                checkPctWarning("equity",  equityValue, nav, 0.40, false, warnings);
                checkPctWarning("cash",    cash,        nav, 0.15, true,  warnings);
                BigDecimal lowVolValue = qty.entrySet().stream()
                    .filter(e -> LOW_VOL_TICKERS.contains(e.getKey()))
                    .map(e -> prices.getOrDefault(e.getKey(), BigDecimal.ZERO).multiply(BigDecimal.valueOf(e.getValue())))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
                checkPctWarning("low-vol", lowVolValue, nav, 0.20, true, warnings);
                yield warnings;
            }
            case BALANCED -> {
                checkPctWarning("equity", equityValue, nav, 0.40, true,  warnings);
                checkPctWarning("equity", equityValue, nav, 0.70, false, warnings);
                checkPctWarning("cash",   cash,        nav, 0.10, true,  warnings);
                checkMaxPerStockWarning(qty, prices, nav, 0.20, warnings);
                checkMaxPerSectorWarning(qty, prices, nav, 0.25, warnings);
                yield warnings;
            }
        };
    }

    // isMin=true → value must be >= limit; isMin=false → value must be <= limit
    private void checkPct(String label, BigDecimal value, BigDecimal nav, double limit, boolean isMin, List<String> out) {
        double pct = value.divide(nav, 6, RoundingMode.HALF_UP).doubleValue();
        if (isMin && pct < limit) out.add(label + " " + pct(pct) + " < min " + pct(limit));
        if (!isMin && pct > limit) out.add(label + " " + pct(pct) + " > max " + pct(limit));
    }

    private void checkPctWarning(String label, BigDecimal value, BigDecimal nav, double limit, boolean isMin, List<String> out) {
        double pct = value.divide(nav, 6, RoundingMode.HALF_UP).doubleValue();
        if (isMin && pct < limit + WARNING_MARGIN && pct >= limit) out.add(label + " approaching min " + pct(limit));
        if (!isMin && pct > limit - WARNING_MARGIN && pct <= limit) out.add(label + " approaching max " + pct(limit));
    }

    private void checkMaxPerStock(Map<String, Integer> qty, Map<String, BigDecimal> prices, BigDecimal nav, double max, List<String> out) {
        for (var e : qty.entrySet()) {
            BigDecimal val = prices.getOrDefault(e.getKey(), BigDecimal.ZERO).multiply(BigDecimal.valueOf(e.getValue()));
            double pct = val.divide(nav, 6, RoundingMode.HALF_UP).doubleValue();
            if (pct > max) out.add(e.getKey() + " " + pct(pct) + " > max single stock " + pct(max));
        }
    }

    private void checkMaxPerStockWarning(Map<String, Integer> qty, Map<String, BigDecimal> prices, BigDecimal nav, double max, List<String> out) {
        for (var e : qty.entrySet()) {
            BigDecimal val = prices.getOrDefault(e.getKey(), BigDecimal.ZERO).multiply(BigDecimal.valueOf(e.getValue()));
            double pct = val.divide(nav, 6, RoundingMode.HALF_UP).doubleValue();
            if (pct > max - WARNING_MARGIN && pct <= max) out.add(e.getKey() + " approaching stock limit " + pct(max));
        }
    }

    private void checkMaxPerSector(Map<String, Integer> qty, Map<String, BigDecimal> prices, BigDecimal nav, double max, List<String> out) {
        Map<String, BigDecimal> sectorValues = computeSectorValues(qty, prices);
        for (var e : sectorValues.entrySet()) {
            double pct = e.getValue().divide(nav, 6, RoundingMode.HALF_UP).doubleValue();
            if (pct > max) out.add("sector " + e.getKey() + " " + pct(pct) + " > max " + pct(max));
        }
    }

    private void checkMaxPerSectorWarning(Map<String, Integer> qty, Map<String, BigDecimal> prices, BigDecimal nav, double max, List<String> out) {
        Map<String, BigDecimal> sectorValues = computeSectorValues(qty, prices);
        for (var e : sectorValues.entrySet()) {
            double pct = e.getValue().divide(nav, 6, RoundingMode.HALF_UP).doubleValue();
            if (pct > max - WARNING_MARGIN && pct <= max) out.add("sector " + e.getKey() + " approaching limit " + pct(max));
        }
    }

    private Map<String, BigDecimal> computeSectorValues(Map<String, Integer> qty, Map<String, BigDecimal> prices) {
        // sector membership is hardcoded to avoid loading stocks every call
        Map<String, String> tickerSector = Map.of(
            "NTEK", "TECHNOLOGY", "VKNG", "INFRASTRUCTURE", "FJRD", "UTILITIES",
            "POLR", "HEALTHCARE", "ARKT", "COMMODITIES",    "BALT", "FINANCIAL",
            "HAVN", "PROPERTY",   "STLM", "CONSUMER"
        );
        Map<String, BigDecimal> result = new HashMap<>();
        for (var e : qty.entrySet()) {
            String sector = tickerSector.getOrDefault(e.getKey(), "UNKNOWN");
            BigDecimal val = prices.getOrDefault(e.getKey(), BigDecimal.ZERO).multiply(BigDecimal.valueOf(e.getValue()));
            result.merge(sector, val, BigDecimal::add);
        }
        return result;
    }

    private Map<String, BigDecimal> getCurrentPrices() {
        Map<String, BigDecimal> prices = new HashMap<>();
        stockRepo.findAll().forEach(s -> prices.put(s.getTicker(), s.getCurrentPrice()));
        return prices;
    }

    private String pct(double v) { return String.format("%.1f%%", v * 100); }
}
