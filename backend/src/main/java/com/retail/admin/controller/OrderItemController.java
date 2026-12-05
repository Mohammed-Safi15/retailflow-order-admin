package com.retail.admin.controller;

import com.retail.admin.model.OrderItem;
import com.retail.admin.service.OrderItemService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/order-items")
public class OrderItemController {
    private final OrderItemService orderItemService;

    public OrderItemController(OrderItemService orderItemService) {
        this.orderItemService = orderItemService;
    }

    @GetMapping
    public List<OrderItem> getAll() {
        return orderItemService.findAll();
    }

    @GetMapping("/{id}")
    public OrderItem getById(@PathVariable Long id) {
        return orderItemService.findById(id);
    }

    @PostMapping
    public OrderItem create(@RequestBody Map<String, Object> body) {
        return orderItemService.create(
                asLong(body.get("orderId")),
                asLong(body.get("productId")),
                asInt(body.get("quantity")));
    }

    @PutMapping("/{id}")
    public OrderItem update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return orderItemService.update(id, asInt(body.get("quantity")));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        orderItemService.delete(id);
    }

    private Long asLong(Object value) {
        return value == null ? null : Long.valueOf(value.toString());
    }

    private Integer asInt(Object value) {
        return value == null ? null : Integer.valueOf(value.toString());
    }
}
