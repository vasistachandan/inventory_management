package com.transunion.inventory.repository;

import com.transunion.inventory.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findTop10ByOrderByOrderTimestampDesc();

    @Query("SELECT COALESCE(SUM(o.totalPrice), 0) FROM Order o")
    BigDecimal sumTotalRevenue();

    @Query("SELECT CAST(o.orderTimestamp AS date), SUM(o.totalPrice) " +
            "FROM Order o WHERE o.orderTimestamp >= :since " +
            "GROUP BY CAST(o.orderTimestamp AS date) " +
            "ORDER BY CAST(o.orderTimestamp AS date) ASC")
    List<Object[]> getRevenueChartDataSince(@org.springframework.data.repository.query.Param("since") LocalDateTime since);
}
