package com.retail.admin.repository;

import com.retail.admin.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    boolean existsByEmail(String email);
    boolean existsByCustomerCode(String customerCode);
}
