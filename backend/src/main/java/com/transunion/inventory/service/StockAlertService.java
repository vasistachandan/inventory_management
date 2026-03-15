package com.transunion.inventory.service;

import com.transunion.inventory.entity.Product;
import com.transunion.inventory.entity.StockAlert;
import com.transunion.inventory.repository.StockAlertRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class StockAlertService {

    @Autowired
    private StockAlertRepository stockAlertRepository;

    @Autowired
    private EmailAlertService emailAlertService;

    public void checkAndAlert(Product product) {
        if (product.getQuantity() < product.getMaxQuantity() * 0.20) {
            StockAlert alert = new StockAlert();
            alert.setProduct(product);
            alert.setAlertType("LOW_STOCK");
            alert.setEmailSent(false);
            alert.setAlertSentAt(LocalDateTime.now());
            stockAlertRepository.save(alert);

            emailAlertService.sendLowStockAlert(product);
            alert.setEmailSent(true);
            stockAlertRepository.save(alert);
        }
    }
}
