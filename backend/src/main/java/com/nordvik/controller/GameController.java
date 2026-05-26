package com.nordvik.controller;

import com.nordvik.entity.GameState;
import com.nordvik.repository.GameStateRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = "*")
public class GameController {

    private final GameStateRepository repo;

    public GameController(GameStateRepository repo) {
        this.repo = repo;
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
        }
        return toDto(state);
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
