package com.transunion.inventory.dto;

import lombok.Data;

@Data
public class OrderResponse {
    private Long orderId;
    private String message;
}
