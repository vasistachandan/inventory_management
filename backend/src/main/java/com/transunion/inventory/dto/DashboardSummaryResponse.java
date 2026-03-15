package com.transunion.inventory.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class DashboardSummaryResponse {
    private long totalItems;
    private long totalUnitsSold;
    private BigDecimal totalRevenue;
    private long lowStockCount;
}
