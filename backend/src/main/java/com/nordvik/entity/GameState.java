package com.nordvik.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "game_state")
public class GameState {

    @Id
    private Long id = 1L;

    @Column(name = "current_day", nullable = false)
    private int currentDay = 0;

    @Column(name = "total_days", nullable = false)
    private int totalDays = 30;

    @Column(name = "tutorial_completed", nullable = false)
    private boolean tutorialCompleted = false;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "last_advanced_at")
    private Instant lastAdvancedAt;

    protected GameState() {}

    public static GameState createNew() {
        return new GameState();
    }

    public Long getId()                  { return id; }
    public int getCurrentDay()           { return currentDay; }
    public int getTotalDays()            { return totalDays; }
    public boolean isTutorialCompleted() { return tutorialCompleted; }
    public Instant getStartedAt()        { return startedAt; }
    public Instant getLastAdvancedAt()   { return lastAdvancedAt; }

    public void start() {
        this.currentDay = 1;
        this.tutorialCompleted = true;
        this.startedAt = Instant.now();
        this.lastAdvancedAt = Instant.now();
    }

    public void advanceDay() {
        if (this.currentDay < this.totalDays) {
            this.currentDay++;
            this.lastAdvancedAt = Instant.now();
        }
    }
}
