package com.nordvik.controller;

import com.nordvik.entity.*;
import com.nordvik.repository.StockRepository;
import com.nordvik.service.ComplianceService;
import com.nordvik.service.TradeService;
import com.nordvik.engine.PriceEngine;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/trades")
@CrossOrigin(origins = "*")
public class TradeController {

    private static final String PLAYER_NAME = "Nordvik Capital";

    private final TradeService tradeService;
    private final ComplianceService complianceService;
    private final PriceEngine priceEngine;
    private final StockRepository stockRepo;

    public TradeController(TradeService tradeService, ComplianceService complianceService,
                           PriceEngine priceEngine, StockRepository stockRepo) {
        this.tradeService = tradeService;
        this.complianceService = complianceService;
        this.priceEngine = priceEngine;
        this.stockRepo = stockRepo;
    }

    public record SubmitTradeRequest(
        String fundId,
        String ticker,
        String direction,
        int quantity,
        String orderType,
        Double limitPrice
    ) {}

    @PostMapping
    public ResponseEntity<?> submitTrade(@RequestBody SubmitTradeRequest req) {
        FundType fundId = FundType.valueOf(req.fundId());
        TradeDirection direction = TradeDirection.valueOf(req.direction());
        OrderType orderType = OrderType.valueOf(req.orderType());
        BigDecimal limitPrice = req.limitPrice() != null ? BigDecimal.valueOf(req.limitPrice()) : null;

        // Compliance pre-check with current market price for market orders
        BigDecimal execPrice = limitPrice != null ? limitPrice
            : stockRepo.findById(req.ticker()).map(Stock::getCurrentPrice)
                .orElseThrow(() -> new IllegalArgumentException("Unknown ticker: " + req.ticker()));
        ComplianceService.ComplianceResult check = complianceService.checkTrade(fundId, req.ticker(), direction, req.quantity(), execPrice);
        if ("BREACH".equals(check.status())) {
            return ResponseEntity.badRequest().body(new ErrorDto("COMPLIANCE_BREACH", check.violations()));
        }

        TradeService.TradeRequest tradeReq = new TradeService.TradeRequest(
            fundId, req.ticker(), direction, req.quantity(), orderType, limitPrice
        );

        Trade trade = tradeService.submitTrade(tradeReq, PLAYER_NAME, priceEngine.getSimTimeStr());
        return ResponseEntity.ok(toDto(trade));
    }

    @GetMapping
    public List<TradeDto> getTrades() {
        return tradeService.getRecentTrades().stream().map(this::toDto).toList();
    }

    private TradeDto toDto(Trade t) {
        return new TradeDto(
            String.valueOf(t.getId()),
            t.getSimTime(),
            t.getTicker(),
            t.getDirection().name(),
            t.getQuantity(),
            t.getPrice().doubleValue(),
            t.getActor(),
            t.getActorType().name(),
            t.getStatus().name()
        );
    }

    public record TradeDto(
        String id, String simTime, String ticker, String direction,
        int quantity, double price, String actor, String actorType, String status
    ) {}

    public record ErrorDto(String code, List<String> violations) {}
}
