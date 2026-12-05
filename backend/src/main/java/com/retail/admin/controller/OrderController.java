package com.retail.admin.controller;

import com.retail.admin.model.SalesOrder;
import com.retail.admin.service.OrderService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<SalesOrder> getAll() { return orderService.findAll(); }

    @GetMapping("/{id}")
    public SalesOrder getById(@PathVariable Long id) { return orderService.findById(id); }

    @PostMapping
    public SalesOrder create(@RequestBody Map<String, Long> body) {
        return orderService.create(body.get("customerId"));
    }

    @PostMapping("/{id}/items")
    public SalesOrder addItems(@PathVariable Long id, @RequestBody Map<String, List<Number>> body) {
        List<Long> productIds = body.getOrDefault("productIds", List.of()).stream().map(Number::longValue).toList();
        List<Integer> quantities = body.getOrDefault("quantities", List.of()).stream().map(Number::intValue).toList();
        return orderService.addItems(id, productIds, quantities);
    }

    @PatchMapping("/{id}/status")
    public SalesOrder updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return orderService.updateStatus(id, body.get("orderStatus"));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { orderService.delete(id); }
}
