package com.transunion.inventory.service;

import com.transunion.inventory.dto.DashboardSummaryResponse;
import com.transunion.inventory.repository.OrderRepository;
import com.transunion.inventory.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    public DashboardSummaryResponse getSummary() {
        DashboardSummaryResponse response = new DashboardSummaryResponse();
        response.setTotalItems(productRepository.count());
        response.setTotalUnitsSold(productRepository.sumTotalUnitsSold());
        response.setTotalRevenue(orderRepository.sumTotalRevenue());
        response.setLowStockCount(productRepository.countLowStockProducts());
        return response;
    }

    public List<Map<String, Object>> getRecentOrders() {
        return orderRepository.findTop10ByOrderByOrderTimestampDesc().stream()
                .map(order -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("orderId", order.getId());
                    map.put("productName", order.getProductName());
                    map.put("quantityRemaining", order.getQuantityRemaining());
                    map.put("orderTimestamp", order.getOrderTimestamp());
                    return map;
                }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getRevenueChartData() {
        LocalDateTime since = LocalDateTime.now().minusDays(30);
        return orderRepository.getRevenueChartDataSince(since).stream()
                .map(row -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("date", row[0].toString());
                    map.put("revenue", row[1]);
                    return map;
                }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getStockChartData() {
        return productRepository.findAll().stream()
                .map(product -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("productName", product.getName());
                    map.put("quantity", product.getQuantity());
                    map.put("maxQuantity", product.getMaxQuantity());
                    return map;
                }).collect(Collectors.toList());
    }
}
