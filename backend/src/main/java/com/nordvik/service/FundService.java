package com.nordvik.service;

import com.nordvik.entity.*;
import com.nordvik.repository.FundRepository;
import com.nordvik.repository.PositionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class FundService {

    private final FundRepository fundRepo;
    private final PositionRepository positionRepo;

    public FundService(FundRepository fundRepo, PositionRepository positionRepo) {
        this.fundRepo = fundRepo;
        this.positionRepo = positionRepo;
    }

    @Transactional
    public void initFunds() {
        if (fundRepo.count() > 0) return;

        fundRepo.saveAll(List.of(
            new Fund(FundType.GROWTH,   "Growth Fund",   new BigDecimal("20000000"), new BigDecimal("3850000")),
            new Fund(FundType.INCOME,   "Income Fund",   new BigDecimal("15000000"), new BigDecimal("10500000")),
            new Fund(FundType.BALANCED, "Balanced Fund", new BigDecimal("12000000"), new BigDecimal("6500000"))
        ));

        positionRepo.saveAll(List.of(
            // Growth Fund — min 70% equity, no FJRD/HAVN
            new Position(FundType.GROWTH, "NTEK", 20_000, new BigDecimal("140.00")),
            new Position(FundType.GROWTH, "POLR", 14_000, new BigDecimal("200.00")),
            new Position(FundType.GROWTH, "BALT", 24_000, new BigDecimal("116.00")),
            new Position(FundType.GROWTH, "ARKT", 35_000, new BigDecimal("65.00")),
            new Position(FundType.GROWTH, "STLM", 44_000, new BigDecimal("52.00")),
            new Position(FundType.GROWTH, "VKNG", 27_000, new BigDecimal("88.00")),

            // Income Fund — max 40% equity (~30%), min 20% low-vol, no ARKT
            // equity at start prices: ~4.5M / 15M = 30% ✓
            new Position(FundType.INCOME, "FJRD", 20_000, new BigDecimal("44.80")),
            new Position(FundType.INCOME, "VKNG", 15_000, new BigDecimal("88.50")),
            new Position(FundType.INCOME, "HAVN",  5_000, new BigDecimal("308.00")),
            new Position(FundType.INCOME, "BALT",  5_000, new BigDecimal("116.00")),
            new Position(FundType.INCOME, "STLM",  3_000, new BigDecimal("53.00")),

            // Balanced Fund — 40–70% equity (~46% at starting prices), min 10% cash (~54%)
            // equity at start prices: ~5.5M / 12M = 46% ✓
            new Position(FundType.BALANCED, "NTEK",  7_000, new BigDecimal("141.00")),
            new Position(FundType.BALANCED, "VKNG", 12_000, new BigDecimal("89.00")),
            new Position(FundType.BALANCED, "HAVN",  4_000, new BigDecimal("310.00")),
            new Position(FundType.BALANCED, "BALT", 10_000, new BigDecimal("117.00")),
            new Position(FundType.BALANCED, "STLM", 12_000, new BigDecimal("54.00")),
            new Position(FundType.BALANCED, "FJRD",  7_000, new BigDecimal("45.10"))
        ));
    }

    @Transactional
    public void resetFunds() {
        positionRepo.deleteAll();
        fundRepo.deleteAll();
    }

    @Transactional(readOnly = true)
    public List<Fund> getAllFunds() {
        return fundRepo.findAll();
    }

    @Transactional(readOnly = true)
    public List<Position> getPositions(FundType fundId) {
        return positionRepo.findByFundId(fundId);
    }

    @Transactional(readOnly = true)
    public List<Position> getAllPositions() {
        return positionRepo.findAll();
    }
}
