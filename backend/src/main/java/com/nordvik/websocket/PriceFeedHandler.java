package com.nordvik.websocket;

import com.nordvik.entity.Stock;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Component
public class PriceFeedHandler {

    private final SimpMessagingTemplate messaging;

    public PriceFeedHandler(SimpMessagingTemplate messaging) {
        this.messaging = messaging;
    }

    public void broadcastPrices(List<Stock> stocks) {
        List<PriceTickMessage> ticks = stocks.stream()
                .map(s -> new PriceTickMessage(
                        s.getTicker(),
                        s.getCurrentPrice(),
                        s.getUpdatedAt()
                ))
                .toList();

        messaging.convertAndSend("/topic/prices", ticks);
    }

    public record PriceTickMessage(
            String ticker,
            BigDecimal price,
            Instant timestamp
    ) {}
}
