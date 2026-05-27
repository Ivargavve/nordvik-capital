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
        fundRepo.save(new Fund(FundType.GROWTH, "Growth Fund", new BigDecimal("10000000"), new BigDecimal("10000000")));
    }

    /** Idempotent — creates the fund with a fresh investor capital injection if it doesn't exist yet. */
    @Transactional
    public void unlockFund(FundType type) {
        if (fundRepo.existsById(type)) return;
        BigDecimal injection = new BigDecimal("2000000");
        String name = type == FundType.INCOME ? "Income Fund" : "Balanced Fund";
        fundRepo.save(new Fund(type, name, injection, injection));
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
