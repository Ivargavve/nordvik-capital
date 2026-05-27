package com.nordvik.controller;

import com.nordvik.service.ScoringService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/score")
@CrossOrigin(origins = "*")
public class ScoreController {

    private final ScoringService scoringService;

    public ScoreController(ScoringService scoringService) {
        this.scoringService = scoringService;
    }

    @GetMapping("/today")
    public ScoringService.ScoreDto getScore() {
        return scoringService.getLatestScore();
    }
}
