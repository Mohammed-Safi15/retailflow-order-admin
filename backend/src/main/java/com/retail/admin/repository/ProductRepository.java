package com.retail.admin.repository;

import com.retail.admin.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsBySku(String sku);
    boolean existsByProductIdIn(java.util.List<Long> orderItemProductIds);
}
