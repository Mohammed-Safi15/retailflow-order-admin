package com.retail.admin.repository;

import com.retail.admin.model.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<SalesOrder, Long> {
}
