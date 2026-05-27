package com.nordvik.repository;

import com.nordvik.entity.DailyScore;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DailyScoreRepository extends JpaRepository<DailyScore, Integer> {
    Optional<DailyScore> findTopByOrderByDayDesc();
}
