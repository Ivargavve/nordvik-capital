package com.nordvik;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class NordvikApplication {
    public static void main(String[] args) {
        SpringApplication.run(NordvikApplication.class, args);
    }
}
