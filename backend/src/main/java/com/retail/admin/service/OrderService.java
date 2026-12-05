package com.retail.admin.service;

import com.retail.admin.model.Customer;
import com.retail.admin.model.OrderItem;
import com.retail.admin.model.Product;
import com.retail.admin.model.SalesOrder;
import com.retail.admin.repository.CustomerRepository;
import com.retail.admin.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final OrderItemService orderItemService;

    public OrderService(OrderRepository orderRepository,
                        CustomerRepository customerRepository,
                        OrderItemService orderItemService) {
        this.orderRepository = orderRepository;
        this.customerRepository = customerRepository;
        this.orderItemService = orderItemService;
    }

    public List<SalesOrder> findAll() {
        return orderRepository.findAll();
    }

    public SalesOrder findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    @Transactional
    public SalesOrder create(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        SalesOrder order = new SalesOrder(
                "ORD-" + System.currentTimeMillis(), customer,
                LocalDateTime.now(), "PENDING");

        return orderRepository.save(order);
    }

    @Transactional
    public SalesOrder addItems(Long orderId, List<Long> productIds, List<Integer> quantities) {
        SalesOrder order = findById(orderId);
        for (int i = 0; i < productIds.size(); i++) {
            orderItemService.create(orderId, productIds.get(i), quantities.get(i));
        }
        return orderRepository.findById(orderId).orElse(order);
    }

    @Transactional
    public SalesOrder updateStatus(Long orderId, String newStatus) {
        SalesOrder order = findById(orderId);
        String current = order.getOrderStatus();

        switch (newStatus) {
            case "PENDING":
                if ("PENDING".equals(current)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Order is already PENDING");
                }
                restoreStock(order, current);
                break;
            case "CONFIRMED":
                if (!"PENDING".equals(current)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Only PENDING orders can be confirmed");
                }
                for (OrderItem item : order.getItems()) {
                    Product product = item.getProduct();
                    if (product.getStockQuantity() < item.getQuantity()) {
                        throw new ResponseStatusException(HttpStatus.CONFLICT,
                                "Insufficient stock for product " + product.getSku());
                    }
                    product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
                }
                break;
            case "CANCELLED":
                if (!"PENDING".equals(current) && !"CONFIRMED".equals(current)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot cancel an order in status " + current);
                }
                restoreStock(order, current);
                break;
            case "SHIPPED":
                if (!"CONFIRMED".equals(current)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Only CONFIRMED orders can be shipped");
                }
                break;
            case "DELIVERED":
                if (!"SHIPPED".equals(current)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Only SHIPPED orders can be delivered");
                }
                break;
            default:
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown order status: " + newStatus);
        }

        order.setOrderStatus(newStatus);
        return orderRepository.save(order);
    }

    // Stock is deducted at CONFIRMED and only given back here, so PENDING and CANCELLED hold none.
    private void restoreStock(SalesOrder order, String currentStatus) {
        if ("PENDING".equals(currentStatus) || "CANCELLED".equals(currentStatus)) {
            return;
        }
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
        }
    }

    @Transactional
    public void delete(Long id) {
        SalesOrder order = findById(id);
        if ("CONFIRMED".equals(order.getOrderStatus()) || "SHIPPED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot delete an order in status " + order.getOrderStatus());
        }
        orderRepository.delete(order);
    }
}
