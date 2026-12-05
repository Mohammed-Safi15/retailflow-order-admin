package com.retail.admin.service;

import com.retail.admin.model.OrderItem;
import com.retail.admin.model.Product;
import com.retail.admin.model.SalesOrder;
import com.retail.admin.repository.OrderItemRepository;
import com.retail.admin.repository.OrderRepository;
import com.retail.admin.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class OrderItemService {
    private static final BigDecimal TAX_RATE = new BigDecimal("0.18");

    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderItemService(OrderItemRepository orderItemRepository,
                            OrderRepository orderRepository,
                            ProductRepository productRepository) {
        this.orderItemRepository = orderItemRepository;
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    public List<OrderItem> findAll() {
        return orderItemRepository.findAll();
    }

    public OrderItem findById(Long id) {
        return orderItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order item not found"));
    }

    @Transactional
    public OrderItem create(Long orderId, Long productId, Integer quantity) {
        SalesOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        validateQuantity(quantity, product);

        OrderItem item = new OrderItem(order, product, quantity,
                product.getUnitPrice(), lineTotal(product.getUnitPrice(), quantity));
        OrderItem saved = orderItemRepository.save(item);
        order.getItems().add(saved);
        recalculateOrder(order);
        return saved;
    }

    @Transactional
    public OrderItem update(Long id, Integer quantity) {
        OrderItem item = findById(id);
        validateQuantity(quantity, item.getProduct());

        item.setQuantity(quantity);
        item.setLineTotal(lineTotal(item.getUnitPrice(), quantity));
        orderItemRepository.save(item);
        recalculateOrder(item.getSalesOrder());
        return item;
    }

    @Transactional
    public void delete(Long id) {
        OrderItem item = findById(id);
        SalesOrder order = item.getSalesOrder();
        order.getItems().remove(item);
        orderItemRepository.delete(item);
        recalculateOrder(order);
    }

    private void validateQuantity(Integer quantity, Product product) {
        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity must be greater than zero");
        }
        if (quantity > product.getStockQuantity()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Quantity " + quantity + " exceeds available stock " + product.getStockQuantity());
        }
    }

    private BigDecimal lineTotal(BigDecimal unitPrice, Integer quantity) {
        return unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);
    }

    private void recalculateOrder(SalesOrder order) {
        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItem item : order.getItems()) {
            subtotal = subtotal.add(item.getLineTotal());
        }
        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal tax = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        order.setSubtotal(subtotal);
        order.setTaxAmount(tax);
        order.setGrandTotal(subtotal.add(tax));
        orderRepository.save(order);
    }
}
