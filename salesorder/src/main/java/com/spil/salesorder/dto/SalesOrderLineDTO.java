package com.spil.salesorder.dto;

import lombok.Data;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Data
public class SalesOrderLineDTO {
    private Long id;
    
    @NotNull(message = "Item is required")
    @Positive(message = "Item ID must be positive")
    private Long itemId;
    
    @Size(max = 50, message = "Item code must not exceed 50 characters")
    private String itemCode;
    
    @NotBlank(message = "Description is required")
    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;
    
    @Size(max = 200, message = "Note must not exceed 200 characters")
    private String note;
    
    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.01", message = "Quantity must be greater than 0")
    @DecimalMax(value = "9999.99", message = "Quantity must not exceed 9999.99")
    private BigDecimal quantity;
    
    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than 0")
    @DecimalMax(value = "99999.99", message = "Price must not exceed 99999.99")
    private BigDecimal price;
    
    @NotNull(message = "Tax rate is required")
    @DecimalMin(value = "0.00", message = "Tax rate cannot be negative")
    @DecimalMax(value = "100.00", message = "Tax rate cannot exceed 100%")
    private BigDecimal taxRate;
    
    @NotNull(message = "Exclusive amount is required")
    @DecimalMin(value = "0.00", message = "Exclusive amount must be non-negative")
    private BigDecimal exclAmount;
    
    @NotNull(message = "Tax amount is required")
    @DecimalMin(value = "0.00", message = "Tax amount must be non-negative")
    private BigDecimal taxAmount;
    
    @NotNull(message = "Inclusive amount is required")
    @DecimalMin(value = "0.00", message = "Inclusive amount must be non-negative")
    private BigDecimal inclAmount;
}
