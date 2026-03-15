package com.transunion.inventory.repository;

import com.transunion.inventory.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("SELECT COUNT(p) FROM Product p WHERE p.quantity < (p.maxQuantity * 0.20)")
    long countLowStockProducts();

    @Query("SELECT COALESCE(SUM(p.totalUnitsSold), 0) FROM Product p")
    long sumTotalUnitsSold();
}
