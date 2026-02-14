package com.spil.salesorder.dto;

import lombok.Data;
import java.math.BigDecimal;

public class DTOs {
    
    @Data
    public static class ClientDTO {
        private Long id;
        private String name;
        private String address1;
        private String address2;
        private String address3;
        private String state;
        private String postCode;
    }

    @Data
    public static class ItemDTO {
        private Long id;
        private String code;
        private String description;
        private BigDecimal unitPrice;
    }
}
