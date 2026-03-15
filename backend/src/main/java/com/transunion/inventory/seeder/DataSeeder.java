package com.transunion.inventory.seeder;

import com.transunion.inventory.entity.Order;
import com.transunion.inventory.entity.Product;
import com.transunion.inventory.entity.User;
import com.transunion.inventory.repository.OrderRepository;
import com.transunion.inventory.repository.ProductRepository;
import com.transunion.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (productRepository.count() > 0) {
            return;
        }

        Files.createDirectories(Paths.get("uploads"));
        createDefaultImage();

        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@test.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole("ADMIN");
        admin.setCreatedAt(LocalDateTime.now());
        userRepository.save(admin);

        User customer = new User();
        customer.setUsername("customer");
        customer.setEmail("customer@test.com");
        customer.setPassword(passwordEncoder.encode("customer123"));
        customer.setRole("CUSTOMER");
        customer.setCreatedAt(LocalDateTime.now());
        userRepository.save(customer);

        String defaultImage = "http://localhost:8080/uploads/default.jpg";

        Product laptop = createProduct("Laptop",
                "High-performance laptop with 16GB RAM and 512GB SSD",
                "Electronics", new BigDecimal("999.99"), 50, 50, defaultImage);

        Product headphones = createProduct("Headphones",
                "Noise-cancelling wireless headphones with 30hr battery",
                "Electronics", new BigDecimal("149.99"), 8, 50, defaultImage);

        Product tshirt = createProduct("T-Shirt",
                "Premium cotton crew neck t-shirt",
                "Clothing", new BigDecimal("29.99"), 100, 100, defaultImage);

        Product jacket = createProduct("Jacket",
                "Water-resistant outdoor jacket with fleece lining",
                "Clothing", new BigDecimal("89.99"), 9, 60, defaultImage);

        Product coffee = createProduct("Coffee Beans",
                "Organic arabica whole bean coffee 1kg",
                "Groceries", new BigDecimal("19.99"), 200, 200, defaultImage);

        Product oil = createProduct("Olive Oil",
                "Extra virgin cold-pressed olive oil 500ml",
                "Groceries", new BigDecimal("12.99"), 5, 40, defaultImage);

        createOrder(customer, laptop, 1, LocalDateTime.now().minusDays(5));
        createOrder(customer, tshirt, 2, LocalDateTime.now().minusDays(3));
        createOrder(customer, coffee, 3, LocalDateTime.now().minusDays(1));

        laptop.setTotalUnitsSold(1);
        productRepository.save(laptop);

        tshirt.setTotalUnitsSold(2);
        productRepository.save(tshirt);

        coffee.setTotalUnitsSold(3);
        productRepository.save(coffee);

        System.out.println("=== Data seeding completed successfully ===");
        System.out.println("Admin:    admin@test.com / admin123");
        System.out.println("Customer: customer@test.com / customer123");
    }

    private Product createProduct(String name, String description, String category,
                                  BigDecimal price, int quantity, int maxQuantity, String imageUrl) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setCategory(category);
        product.setPrice(price);
        product.setQuantity(quantity);
        product.setMaxQuantity(maxQuantity);
        product.setTotalUnitsSold(0);
        product.setImageUrl(imageUrl);
        product.setIsAvailable(true);
        product.setCreatedAt(LocalDateTime.now());
        return productRepository.save(product);
    }

    private void createOrder(User user, Product product, int qty, LocalDateTime timestamp) {
        Order order = new Order();
        order.setUser(user);
        order.setProduct(product);
        order.setProductName(product.getName());
        order.setQuantityOrdered(qty);
        order.setQuantityRemaining(product.getQuantity());
        order.setTotalPrice(product.getPrice().multiply(BigDecimal.valueOf(qty)));
        order.setOrderTimestamp(timestamp);
        orderRepository.save(order);
    }

    private void createDefaultImage() {
        try {
            Path path = Paths.get("uploads", "default.jpg");
            if (!Files.exists(path)) {
                BufferedImage img = new BufferedImage(400, 400, BufferedImage.TYPE_INT_RGB);
                Graphics2D g2d = img.createGraphics();
                g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
                g2d.setColor(new Color(30, 30, 46));
                g2d.fillRect(0, 0, 400, 400);
                g2d.setColor(new Color(99, 102, 241));
                g2d.setFont(new Font("SansSerif", Font.BOLD, 28));
                g2d.drawString("No Image", 125, 195);
                g2d.setFont(new Font("SansSerif", Font.PLAIN, 16));
                g2d.setColor(new Color(148, 163, 184));
                g2d.drawString("Placeholder", 148, 225);
                g2d.dispose();
                ImageIO.write(img, "jpg", path.toFile());
            }
        } catch (Exception e) {
            System.err.println("Could not create default image: " + e.getMessage());
        }
    }
}
