package com.spil.salesorder.dto;

import lombok.Data;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class SalesOrderDTO {
    private Long id;

    @NotBlank(message = "Invoice number is required")
    @Size(max = 50, message = "Invoice number must not exceed 50 characters")
    @Pattern(regexp = "^[A-Z0-9-]+$", message = "Invoice number must contain only uppercase letters, numbers, and hyphens")
    private String invoiceNo;

    @NotNull(message = "Invoice date is required")
    @PastOrPresent(message = "Invoice date cannot be in the future")
    private LocalDate invoiceDate;

    @Size(max = 100, message = "Reference number must not exceed 100 characters")
    private String referenceNo;

    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String note;

    @NotNull(message = "Customer is required")
    @Positive(message = "Customer ID must be positive")
    private Long clientId;

    private String clientName;

    @NotBlank(message = "Address line 1 is required")
    @Size(max = 200, message = "Address line 1 must not exceed 200 characters")
    private String deliveryAddress1;

    @Size(max = 200, message = "Address line 2 must not exceed 200 characters")
    private String deliveryAddress2;

    @NotBlank(message = "Suburb/City is required")
    @Size(max = 100, message = "Suburb/City must not exceed 100 characters")
    private String deliveryAddress3;

    @NotBlank(message = "State is required")
    @Size(max = 50, message = "State must not exceed 50 characters")
    private String deliveryState;

    @NotBlank(message = "Post code is required")
    @Pattern(regexp = "^\\d{4}$", message = "Post code must be exactly 4 digits")
    private String deliveryPostCode;

    @NotNull(message = "Total exclusive amount is required")
    @DecimalMin(value = "0.00", message = "Total exclusive amount must be non-negative")
    private BigDecimal totalExcl;

    @NotNull(message = "Total tax amount is required")
    @DecimalMin(value = "0.00", message = "Total tax amount must be non-negative")
    private BigDecimal totalTax;

    @NotNull(message = "Total inclusive amount is required")
    @DecimalMin(value = "0.00", message = "Total inclusive amount must be non-negative")
    private BigDecimal totalIncl;

    @NotEmpty(message = "At least one line item is required")
    @Valid
    private List<SalesOrderLineDTO> lines;
}
