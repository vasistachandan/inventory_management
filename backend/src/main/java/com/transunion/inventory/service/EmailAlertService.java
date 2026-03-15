package com.transunion.inventory.service;

import com.transunion.inventory.entity.Product;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailAlertService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String adminEmail;

    public void sendLowStockAlert(Product product) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(adminEmail);
            message.setSubject("Low Stock Alert: " + product.getName());
            message.setText(
                    "Hello Admin,\n\n" +
                    "This is an automated alert from the Inventory Management System at TransUnion.\n\n" +
                    "Product: " + product.getName() + "\n" +
                    "Product ID: " + product.getId() + "\n" +
                    "Current Stock: " + product.getQuantity() + " units\n" +
                    "Maximum Stock: " + product.getMaxQuantity() + " units\n" +
                    "Threshold: " + (int)(product.getMaxQuantity() * 0.20) + " units\n\n" +
                    "Please restock this item immediately.\n\n" +
                    "— Inventory Management System"
            );
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email alert: " + e.getMessage());
        }
    }
}
