package com.retail.admin.service;

import com.retail.admin.model.Product;
import com.retail.admin.repository.ProductRepository;
import com.retail.admin.repository.OrderItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductService {
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;

    public ProductService(ProductRepository productRepository, OrderItemRepository orderItemRepository) {
        this.productRepository = productRepository;
        this.orderItemRepository = orderItemRepository;
    }

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    @Transactional
    public Product create(Product product) {
        return productRepository.save(product);
    }

    @Transactional
    public Product update(Long id, Product product) {
        Product existing = findById(id);
        existing.setProductName(product.getProductName());
        existing.setCategory(product.getCategory());
        existing.setUnitPrice(product.getUnitPrice());
        existing.setStockQuantity(product.getStockQuantity());
        existing.setDescription(product.getDescription());
        existing.setActive(product.getActive());
        return productRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (orderItemRepository.existsByProductProductId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot delete product with existing order items. Please deactivate instead.");
        }
        productRepository.delete(findById(id));
    }
}
