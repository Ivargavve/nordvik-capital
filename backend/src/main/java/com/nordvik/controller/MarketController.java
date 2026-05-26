package com.nordvik.controller;

import com.nordvik.entity.PriceHistory;
import com.nordvik.entity.Stock;
import com.nordvik.repository.PriceHistoryRepository;
import com.nordvik.repository.StockRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/market")
@CrossOrigin(origins = "*")
public class MarketController {

    private final StockRepository stockRepo;
    private final PriceHistoryRepository historyRepo;

    public MarketController(StockRepository stockRepo, PriceHistoryRepository historyRepo) {
        this.stockRepo = stockRepo;
        this.historyRepo = historyRepo;
    }

    @GetMapping("/stocks")
    public List<Stock> getAllStocks() {
        return stockRepo.findAll();
    }

    @GetMapping("/stocks/{ticker}/history")
    public List<PriceHistory> getPriceHistory(@PathVariable String ticker) {
        return historyRepo.findTop480ByTickerOrderBySimulatedTimestampAsc(ticker);
    }
}
