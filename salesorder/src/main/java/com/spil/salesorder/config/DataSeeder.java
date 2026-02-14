package com.spil.salesorder.config;

import com.spil.salesorder.model.Client;
import com.spil.salesorder.model.Item;
import com.spil.salesorder.repository.ClientRepository;
import com.spil.salesorder.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.Arrays;

@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    private static final Logger logger = LoggerFactory.getLogger(DataSeeder.class);

    private final ClientRepository clientRepository;
    private final ItemRepository itemRepository;

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            if (clientRepository.count() == 0) {
                Client c1 = new Client(null, "Kasun Kalhara", "123 Main St", "Kelaniya", "Gampaha", "Western", "1001");
                Client c2 = new Client(null, "Samitha Mudunkotuwa", "456 School Ave", "", "Colombo", "Western",
                        "9001");
                Client c3 = new Client(null, "Umaria Singhewansa", "789 Temple Ln", "Building 10", "Kandy", "Central",
                        "6001");
                clientRepository.saveAll(Arrays.asList(c1, c2, c3));
                logger.info("Seeded {} clients", clientRepository.count());
            }

            if (itemRepository.count() == 0) {
                Item i1 = new Item(null, "ITM001", "Laptop", new BigDecimal("120000.00"));
                Item i2 = new Item(null, "ITM002", "Mouse", new BigDecimal("2500.00"));
                Item i3 = new Item(null, "ITM003", "Keyboard", new BigDecimal("7500.00"));
                Item i4 = new Item(null, "ITM004", "Monitor", new BigDecimal("30000.00"));
                itemRepository.saveAll(Arrays.asList(i1, i2, i3, i4));
                logger.info("Seeded {} items", itemRepository.count());
            }
        };
    }
}
