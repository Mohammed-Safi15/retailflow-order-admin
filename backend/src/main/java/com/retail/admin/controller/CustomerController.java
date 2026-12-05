package com.retail.admin.controller;

import com.retail.admin.model.Customer;
import com.retail.admin.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {
    private final CustomerService customerService;

    @Autowired
    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public List<Customer> getAll() { return customerService.findAll(); }

    @GetMapping("/{id}")
    public Customer getById(@PathVariable Long id) { return customerService.findById(id); }

    @PostMapping
    public Customer create(@RequestBody Customer customer) { return customerService.create(customer); }

    @PutMapping("/{id}")
    public Customer update(@PathVariable Long id, @RequestBody Customer customer) { return customerService.update(id, customer); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { customerService.delete(id); }
}
