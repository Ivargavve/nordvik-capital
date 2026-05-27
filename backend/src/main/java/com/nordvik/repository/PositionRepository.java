package com.nordvik.repository;

import com.nordvik.entity.FundType;
import com.nordvik.entity.Position;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PositionRepository extends JpaRepository<Position, Long> {
    List<Position> findByFundId(FundType fundId);
    Optional<Position> findByFundIdAndTicker(FundType fundId, String ticker);
    List<Position> findByTicker(String ticker);
}
