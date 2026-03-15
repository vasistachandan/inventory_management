package com.transunion.inventory.service;

import com.transunion.inventory.dto.OrderRequest;
import com.transunion.inventory.dto.OrderResponse;
import com.transunion.inventory.entity.Order;
import com.transunion.inventory.entity.Product;
import com.transunion.inventory.entity.User;
import com.transunion.inventory.repository.OrderRepository;
import com.transunion.inventory.repository.ProductRepository;
import com.transunion.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StockAlertService stockAlertService;

    @Transactional
    public OrderResponse placeOrder(OrderRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!product.getIsAvailable()) {
            throw new RuntimeException("Product not available");
        }

        if (product.getQuantity() < request.getQuantityOrdered()) {
            throw new RuntimeException("Insufficient stock");
        }

        product.setQuantity(product.getQuantity() - request.getQuantityOrdered());
        product.setTotalUnitsSold(product.getTotalUnitsSold() + request.getQuantityOrdered());
        if (product.getQuantity() == 0) {
            product.setIsAvailable(false);
        }
        product.setUpdatedAt(LocalDateTime.now());
        productRepository.save(product);

        Order order = new Order();
        order.setUser(user);
        order.setProduct(product);
        order.setProductName(product.getName());
        order.setQuantityOrdered(request.getQuantityOrdered());
        order.setQuantityRemaining(product.getQuantity());
        order.setTotalPrice(product.getPrice().multiply(BigDecimal.valueOf(request.getQuantityOrdered())));
        order.setOrderTimestamp(LocalDateTime.now());
        orderRepository.save(order);

        stockAlertService.checkAndAlert(product);

        OrderResponse response = new OrderResponse();
        response.setOrderId(order.getId());
        response.setMessage("Order placed successfully");
        return response;
    }
}
