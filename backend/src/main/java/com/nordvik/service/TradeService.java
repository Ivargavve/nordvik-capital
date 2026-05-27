package com.nordvik.service;

import com.nordvik.entity.*;
import com.nordvik.repository.FundRepository;
import com.nordvik.repository.PositionRepository;
import com.nordvik.repository.StockRepository;
import com.nordvik.repository.TradeRepository;
import com.nordvik.websocket.TradeFeedHandler;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class TradeService {

    private static final BigDecimal COMMISSION = new BigDecimal("0.0015");

    private final TradeRepository tradeRepo;
    private final FundRepository fundRepo;
    private final PositionRepository positionRepo;
    private final StockRepository stockRepo;
    private final TradeFeedHandler tradeFeed;

    public TradeService(TradeRepository tradeRepo, FundRepository fundRepo,
                        PositionRepository positionRepo, StockRepository stockRepo,
                        TradeFeedHandler tradeFeed) {
        this.tradeRepo = tradeRepo;
        this.fundRepo = fundRepo;
        this.positionRepo = positionRepo;
        this.stockRepo = stockRepo;
        this.tradeFeed = tradeFeed;
    }

    public record TradeRequest(
        FundType fundId,
        String ticker,
        TradeDirection direction,
        int quantity,
        OrderType orderType,
        BigDecimal limitPrice
    ) {}

    /** Submit a player trade. Market orders fill immediately; limit orders queue. */
    @Transactional
    public Trade submitTrade(TradeRequest req, String playerName, String simTime) {
        BigDecimal currentPrice = stockRepo.findById(req.ticker())
            .map(Stock::getCurrentPrice)
            .orElseThrow(() -> new IllegalArgumentException("Unknown ticker: " + req.ticker()));

        BigDecimal execPrice = req.orderType() == OrderType.MARKET ? currentPrice : req.limitPrice();
        TradeStatus status = req.orderType() == OrderType.MARKET ? TradeStatus.PENDING : TradeStatus.SUBMITTED;

        Trade trade = new Trade(req.fundId(), req.ticker(), req.direction(), req.quantity(),
            execPrice, req.limitPrice(), status, req.orderType(), playerName, ActorType.PLAYER, simTime);
        trade = tradeRepo.save(trade);

        if (req.orderType() == OrderType.MARKET) {
            trade = fillTrade(trade, execPrice);
        }

        tradeFeed.broadcast(trade);
        return trade;
    }

    /** Submit a bot trade (no fund association, always fills immediately). */
    @Transactional
    public Trade submitBotTrade(String ticker, TradeDirection direction, int quantity,
                                BigDecimal price, String actor, String simTime) {
        Trade trade = new Trade(null, ticker, direction, quantity, price, null,
            TradeStatus.PENDING, OrderType.MARKET, actor, ActorType.BOT, simTime);
        trade = tradeRepo.save(trade);
        trade.setStatus(TradeStatus.FILLED);
        trade = tradeRepo.save(trade);
        tradeFeed.broadcast(trade);
        return trade;
    }

    /** Check pending limit orders against current prices each second. */
    @Scheduled(fixedRate = 1000)
    @Transactional
    public void processLimitOrders() {
        List<Trade> pending = tradeRepo.findByStatus(TradeStatus.SUBMITTED);
        if (pending.isEmpty()) return;

        for (Trade trade : pending) {
            BigDecimal currentPrice = stockRepo.findById(trade.getTicker())
                .map(Stock::getCurrentPrice)
                .orElse(null);
            if (currentPrice == null) continue;

            boolean shouldFill = trade.getDirection() == TradeDirection.BUY
                ? currentPrice.compareTo(trade.getLimitPrice()) <= 0
                : currentPrice.compareTo(trade.getLimitPrice()) >= 0;

            if (shouldFill) {
                fillTrade(trade, currentPrice);
                tradeFeed.broadcast(trade);
            }
        }
    }

    private Trade fillTrade(Trade trade, BigDecimal price) {
        trade.setPrice(price);
        trade.setStatus(TradeStatus.FILLED);

        if (trade.getFundId() != null) {
            applyToFund(trade);
        }

        return tradeRepo.save(trade);
    }

    private void applyToFund(Trade trade) {
        Fund fund = fundRepo.findById(trade.getFundId())
            .orElseThrow(() -> new IllegalStateException("Fund not found: " + trade.getFundId()));

        BigDecimal notional = trade.getPrice().multiply(BigDecimal.valueOf(trade.getQuantity()));
        BigDecimal commission = trade.getOrderType() == OrderType.MARKET
            ? notional.multiply(COMMISSION).setScale(2, RoundingMode.HALF_UP)
            : BigDecimal.ZERO;

        if (trade.getDirection() == TradeDirection.BUY) {
            fund.deductCash(notional.add(commission));
            addPosition(trade.getFundId(), trade.getTicker(), trade.getQuantity(), trade.getPrice());
        } else {
            fund.addCash(notional.subtract(commission));
            removePosition(trade.getFundId(), trade.getTicker(), trade.getQuantity());
        }

        fundRepo.save(fund);
    }

    private void addPosition(FundType fundId, String ticker, int qty, BigDecimal price) {
        positionRepo.findByFundIdAndTicker(fundId, ticker).ifPresentOrElse(
            pos -> {
                pos.addShares(qty, price);
                positionRepo.save(pos);
            },
            () -> positionRepo.save(new Position(fundId, ticker, qty, price))
        );
    }

    private void removePosition(FundType fundId, String ticker, int qty) {
        positionRepo.findByFundIdAndTicker(fundId, ticker).ifPresent(pos -> {
            pos.removeShares(qty);
            if (pos.getQuantity() <= 0) {
                positionRepo.delete(pos);
            } else {
                positionRepo.save(pos);
            }
        });
    }

    @Transactional(readOnly = true)
    public List<Trade> getRecentTrades() {
        return tradeRepo.findTop100ByOrderByCreatedAtDesc();
    }
}
