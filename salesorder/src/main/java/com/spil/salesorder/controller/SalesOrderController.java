package com.spil.salesorder.controller;

import com.spil.salesorder.dto.SalesOrderDTO;
import com.spil.salesorder.service.SalesOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class SalesOrderController {

    private final SalesOrderService salesOrderService;

    @GetMapping
    public List<SalesOrderDTO> getAllOrders() {
        return salesOrderService.getAllOrders();
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalesOrderDTO> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(salesOrderService.getOrderById(id));
    }

    @PostMapping
    public ResponseEntity<SalesOrderDTO> createOrder(@Valid @RequestBody SalesOrderDTO dto) {
        return ResponseEntity.ok(salesOrderService.createOrder(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SalesOrderDTO> updateOrder(@PathVariable Long id, @Valid @RequestBody SalesOrderDTO dto) {
        return ResponseEntity.ok(salesOrderService.updateOrder(id, dto));
    }
}
