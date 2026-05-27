package com.nordvik.repository;

import com.nordvik.entity.FundType;
import com.nordvik.entity.OrderType;
import com.nordvik.entity.Trade;
import com.nordvik.entity.TradeStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TradeRepository extends JpaRepository<Trade, Long> {
    List<Trade> findTop100ByOrderByCreatedAtDesc();
    List<Trade> findByStatus(TradeStatus status);
    List<Trade> findByFundIdAndOrderType(FundType fundId, OrderType orderType);
    long countByFundIdAndOrderType(FundType fundId, OrderType orderType);
    long countByFundIdAndOrderTypeNot(FundType fundId, OrderType orderType);
}
