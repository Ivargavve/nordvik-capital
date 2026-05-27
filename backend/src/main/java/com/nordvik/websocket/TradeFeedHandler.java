package com.nordvik.websocket;

import com.nordvik.entity.Trade;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
public class TradeFeedHandler {

    private final SimpMessagingTemplate messaging;

    public TradeFeedHandler(SimpMessagingTemplate messaging) {
        this.messaging = messaging;
    }

    public void broadcast(Trade trade) {
        messaging.convertAndSend("/topic/trades", toMessage(trade));
    }

    private TradeMessage toMessage(Trade trade) {
        return new TradeMessage(
            String.valueOf(trade.getId()),
            trade.getSimTime(),
            trade.getTicker(),
            trade.getDirection().name(),
            trade.getQuantity(),
            trade.getPrice().doubleValue(),
            trade.getActor(),
            trade.getActorType().name(),
            trade.getStatus().name()
        );
    }

    public record TradeMessage(
        String id,
        String simTime,
        String ticker,
        String direction,
        int quantity,
        double price,
        String actor,
        String actorType,
        String status
    ) {}
}
