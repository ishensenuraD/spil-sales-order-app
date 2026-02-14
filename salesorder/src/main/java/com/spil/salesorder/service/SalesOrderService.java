package com.spil.salesorder.service;

import com.spil.salesorder.dto.SalesOrderDTO;
import com.spil.salesorder.dto.SalesOrderLineDTO;
import com.spil.salesorder.model.Client;
import com.spil.salesorder.model.Item;
import com.spil.salesorder.model.SalesOrder;
import com.spil.salesorder.model.SalesOrderLine;
import com.spil.salesorder.repository.ClientRepository;
import com.spil.salesorder.repository.ItemRepository;
import com.spil.salesorder.repository.SalesOrderRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final ClientRepository clientRepository;
    private final ItemRepository itemRepository;

    public List<SalesOrderDTO> getAllOrders() {
        return salesOrderRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public SalesOrderDTO getOrderById(Long id) {
        return salesOrderRepository.findById(id)
                .map(this::convertToDTO)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    @Transactional
    public SalesOrderDTO createOrder(SalesOrderDTO dto) {
        validateBusinessRules(dto, null);
        SalesOrder order = new SalesOrder();
        updateOrderFromDTO(order, dto);
        SalesOrder savedOrder = salesOrderRepository.save(order);
        return convertToDTO(savedOrder);
    }

    @Transactional
    public SalesOrderDTO updateOrder(Long id, SalesOrderDTO dto) {
        SalesOrder order = salesOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        validateBusinessRules(dto, id);
        updateOrderFromDTO(order, dto);
        SalesOrder savedOrder = salesOrderRepository.save(order);
        return convertToDTO(savedOrder);
    }

    private void validateBusinessRules(SalesOrderDTO dto, Long excludeId) {
        // Check if invoice number already exists (for new orders or different orders)
        if (dto.getInvoiceNo() != null) {
            salesOrderRepository.findByInvoiceNo(dto.getInvoiceNo())
                    .ifPresent(existingOrder -> {
                        if (excludeId == null || !existingOrder.getId().equals(excludeId)) {
                            throw new IllegalArgumentException(
                                    "Invoice number '" + dto.getInvoiceNo() + "' already exists");
                        }
                    });
        }

        // Validate line items
        if (dto.getLines() != null) {
            for (SalesOrderLineDTO lineDTO : dto.getLines()) {
                // Validate item exists
                if (lineDTO.getItemId() != null) {
                    itemRepository.findById(lineDTO.getItemId())
                            .orElseThrow(() -> new IllegalArgumentException(
                                    "Item with ID " + lineDTO.getItemId() + " not found"));
                }

                BigDecimal qty = lineDTO.getQuantity();
                BigDecimal price = lineDTO.getPrice();
                BigDecimal taxRate = lineDTO.getTaxRate();

                if (qty != null && price != null && taxRate != null) {
                    BigDecimal expectedExcl = qty.multiply(price);
                    BigDecimal expectedTax = expectedExcl.multiply(taxRate).divide(BigDecimal.valueOf(100), 2,
                            RoundingMode.HALF_UP);
                    BigDecimal expectedIncl = expectedExcl.add(expectedTax);

                    if (lineDTO.getExclAmount() != null &&
                            lineDTO.getExclAmount().compareTo(expectedExcl) != 0) {
                        throw new IllegalArgumentException("Exclusive amount calculation mismatch for item");
                    }

                    if (lineDTO.getInclAmount() != null &&
                            lineDTO.getInclAmount().compareTo(expectedIncl) != 0) {
                        throw new IllegalArgumentException("Inclusive amount calculation mismatch for item");
                    }
                }
            }
        }
    }

    private void updateOrderFromDTO(SalesOrder order, SalesOrderDTO dto) {
        Client client = clientRepository.findById(dto.getClientId())
                .orElseThrow(() -> new RuntimeException("Client not found"));

        order.setClient(client);
        order.setInvoiceNo(dto.getInvoiceNo());
        order.setInvoiceDate(dto.getInvoiceDate());
        order.setReferenceNo(dto.getReferenceNo());
        order.setNote(dto.getNote());
        order.setDeliveryAddress1(dto.getDeliveryAddress1());
        order.setDeliveryAddress2(dto.getDeliveryAddress2());
        order.setDeliveryAddress3(dto.getDeliveryAddress3());
        order.setDeliveryState(dto.getDeliveryState());
        order.setDeliveryPostCode(dto.getDeliveryPostCode());

        order.getLines().clear();

        BigDecimal totalExcl = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;
        BigDecimal totalIncl = BigDecimal.ZERO;

        if (dto.getLines() != null) {
            for (SalesOrderLineDTO lineDTO : dto.getLines()) {
                SalesOrderLine line = new SalesOrderLine();
                Item item = itemRepository.findById(lineDTO.getItemId())
                        .orElseThrow(() -> new RuntimeException("Item not found"));

                line.setItem(item);
                line.setDescription(lineDTO.getDescription());
                line.setNote(lineDTO.getNote());
                line.setQuantity(lineDTO.getQuantity());
                line.setPrice(lineDTO.getPrice());
                line.setTaxRate(lineDTO.getTaxRate());

                // Calculate line totals
                BigDecimal excl = line.getQuantity().multiply(line.getPrice());
                BigDecimal tax = excl.multiply(line.getTaxRate()).divide(BigDecimal.valueOf(100), 2,
                        RoundingMode.HALF_UP);
                BigDecimal incl = excl.add(tax);

                line.setExclAmount(excl);
                line.setTaxAmount(tax);
                line.setInclAmount(incl);

                order.addLine(line);

                totalExcl = totalExcl.add(excl);
                totalTax = totalTax.add(tax);
                totalIncl = totalIncl.add(incl);
            }
        }

        order.setTotalExcl(totalExcl);
        order.setTotalTax(totalTax);
        order.setTotalIncl(totalIncl);
    }

    private SalesOrderDTO convertToDTO(SalesOrder order) {
        SalesOrderDTO dto = new SalesOrderDTO();
        dto.setId(order.getId());
        dto.setInvoiceNo(order.getInvoiceNo());
        dto.setInvoiceDate(order.getInvoiceDate());
        dto.setReferenceNo(order.getReferenceNo());
        dto.setNote(order.getNote());
        dto.setClientId(order.getClient().getId());
        dto.setClientName(order.getClient().getName());

        dto.setDeliveryAddress1(order.getDeliveryAddress1());
        dto.setDeliveryAddress2(order.getDeliveryAddress2());
        dto.setDeliveryAddress3(order.getDeliveryAddress3());
        dto.setDeliveryState(order.getDeliveryState());
        dto.setDeliveryPostCode(order.getDeliveryPostCode());

        dto.setTotalExcl(order.getTotalExcl());
        dto.setTotalTax(order.getTotalTax());
        dto.setTotalIncl(order.getTotalIncl());

        List<SalesOrderLineDTO> lines = order.getLines().stream().map(line -> {
            SalesOrderLineDTO lineDTO = new SalesOrderLineDTO();
            lineDTO.setId(line.getId());
            lineDTO.setItemId(line.getItem().getId());
            lineDTO.setItemCode(line.getItem().getCode());
            lineDTO.setDescription(line.getDescription());
            lineDTO.setNote(line.getNote());
            lineDTO.setQuantity(line.getQuantity());
            lineDTO.setPrice(line.getPrice());
            lineDTO.setTaxRate(line.getTaxRate());
            lineDTO.setExclAmount(line.getExclAmount());
            lineDTO.setTaxAmount(line.getTaxAmount());
            lineDTO.setInclAmount(line.getInclAmount());
            return lineDTO;
        }).collect(Collectors.toList());

        dto.setLines(lines);
        return dto;
    }
}
