package com.nordvik.controller;

import com.nordvik.engine.PriceEngine;
import com.nordvik.entity.GameState;
import com.nordvik.repository.*;
import com.nordvik.service.FundService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = "*")
public class GameController {

    private final GameStateRepository repo;
    private final FundService fundService;
    private final TradeRepository tradeRepo;
    private final StockRepository stockRepo;
    private final PriceHistoryRepository priceHistoryRepo;
    private final PriceEngine priceEngine;

    public GameController(GameStateRepository repo, FundService fundService, TradeRepository tradeRepo,
                          StockRepository stockRepo, PriceHistoryRepository priceHistoryRepo,
                          PriceEngine priceEngine) {
        this.repo = repo;
        this.fundService = fundService;
        this.tradeRepo = tradeRepo;
        this.stockRepo = stockRepo;
        this.priceHistoryRepo = priceHistoryRepo;
        this.priceEngine = priceEngine;
    }

    @GetMapping("/state")
    public GameStateDto getState() {
        GameState state = getOrCreate();
        return toDto(state);
    }

    @PostMapping("/start")
    public GameStateDto start() {
        GameState state = getOrCreate();
        if (state.getCurrentDay() == 0) {
            state.start();
            repo.save(state);
            fundService.initFunds();
        }
        return toDto(state);
    }

    @PostMapping("/reset")
    public GameStateDto reset() {
        fundService.resetFunds();
        tradeRepo.deleteAll();
        priceHistoryRepo.deleteAll();
        var stocks = stockRepo.findAll();
        stocks.forEach(s -> s.resetToStartingPrice());
        stockRepo.saveAll(stocks);
        priceEngine.resetClock();
        repo.deleteAll();
        GameState fresh = repo.save(GameState.createNew());
        return toDto(fresh);
    }

    @PostMapping("/advance-day")
    public ResponseEntity<GameStateDto> advanceDay() {
        GameState state = getOrCreate();
        if (state.getCurrentDay() == 0) {
            return ResponseEntity.badRequest().build();
        }
        state.advanceDay();
        repo.save(state);
        return ResponseEntity.ok(toDto(state));
    }

    private GameState getOrCreate() {
        return repo.findById(1L).orElseGet(() -> repo.save(GameState.createNew()));
    }

    private GameStateDto toDto(GameState s) {
        return new GameStateDto(
            s.getCurrentDay(),
            s.getTotalDays(),
            s.isTutorialCompleted(),
            s.getStartedAt() != null ? s.getStartedAt().toString() : null,
            s.getLastAdvancedAt() != null ? s.getLastAdvancedAt().toString() : null
        );
    }

    public record GameStateDto(
        int currentDay,
        int totalDays,
        boolean tutorialCompleted,
        String startedAt,
        String lastAdvancedAt
    ) {}
}
