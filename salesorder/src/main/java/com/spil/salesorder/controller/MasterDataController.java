package com.spil.salesorder.controller;

import com.spil.salesorder.model.Client;
import com.spil.salesorder.model.Item;
import com.spil.salesorder.service.MasterDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MasterDataController {

    private final MasterDataService masterDataService;

    @GetMapping("/clients")
    public List<Client> getAllClients() {
        return masterDataService.getAllClients();
    }

    @GetMapping("/items")
    public List<Item> getAllItems() {
        return masterDataService.getAllItems();
    }
}
