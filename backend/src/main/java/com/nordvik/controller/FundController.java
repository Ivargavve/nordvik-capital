package com.nordvik.controller;

import com.nordvik.entity.*;
import com.nordvik.service.ComplianceService;
import com.nordvik.service.FundService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/funds")
@CrossOrigin(origins = "*")
public class FundController {

    private final FundService fundService;
    private final ComplianceService complianceService;

    public FundController(FundService fundService, ComplianceService complianceService) {
        this.fundService = fundService;
        this.complianceService = complianceService;
    }

    @GetMapping
    public List<FundDto> getFunds() {
        return fundService.getAllFunds().stream()
            .map(f -> {
                List<PositionDto> positions = fundService.getPositions(f.getId()).stream()
                    .map(p -> new PositionDto(p.getTicker(), p.getQuantity(), p.getAvgCost().doubleValue()))
                    .toList();
                String compliance = complianceService.computeStatus(f.getId()).status();
                return new FundDto(
                    f.getId().name(),
                    f.getName(),
                    f.getStartingAum().doubleValue(),
                    f.getCash().doubleValue(),
                    compliance,
                    positions
                );
            })
            .toList();
    }

    @PostMapping("/unlock/{fundId}")
    public ResponseEntity<Void> unlock(@PathVariable String fundId) {
        try {
            FundType type = FundType.valueOf(fundId.toUpperCase());
            if (type == FundType.GROWTH) return ResponseEntity.badRequest().build();
            fundService.unlockFund(type);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    public record PositionDto(String ticker, int quantity, double avgCost) {}

    public record FundDto(
        String id,
        String name,
        double startingAum,
        double cash,
        String compliance,
        List<PositionDto> positions
    ) {}
}
