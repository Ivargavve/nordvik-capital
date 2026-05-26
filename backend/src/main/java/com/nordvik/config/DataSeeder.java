package com.nordvik.config;

import com.nordvik.entity.Sector;
import com.nordvik.entity.Stock;
import com.nordvik.entity.VolatilityTier;
import com.nordvik.repository.StockRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    ApplicationRunner seedStocks(StockRepository repo) {
        return args -> {
            if (repo.count() > 0) return;

            repo.saveAll(List.of(
                    new Stock("NTEK", "NordTech AB",          Sector.TECHNOLOGY,      VolatilityTier.HIGH,      new BigDecimal("142.50")),
                    new Stock("VKNG", "Viking Logistics",     Sector.INFRASTRUCTURE,  VolatilityTier.LOW,       new BigDecimal("89.20")),
                    new Stock("FJRD", "Fjord Energy",         Sector.UTILITIES,       VolatilityTier.VERY_LOW,  new BigDecimal("45.10")),
                    new Stock("POLR", "Polar Pharma",         Sector.HEALTHCARE,      VolatilityTier.VERY_HIGH, new BigDecimal("203.00")),
                    new Stock("ARKT", "Arctic Mining",        Sector.COMMODITIES,     VolatilityTier.VERY_HIGH, new BigDecimal("67.80")),
                    new Stock("BALT", "Baltic Bank",          Sector.FINANCIAL,       VolatilityTier.MEDIUM,    new BigDecimal("118.40")),
                    new Stock("HAVN", "Hamnen Real Estate",   Sector.PROPERTY,        VolatilityTier.LOW,       new BigDecimal("312.00")),
                    new Stock("STLM", "Stockholm Media",      Sector.CONSUMER,        VolatilityTier.MEDIUM,    new BigDecimal("54.30"))
            ));
        };
    }
}
