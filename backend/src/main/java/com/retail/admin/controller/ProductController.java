package com.retail.admin.controller;

import com.retail.admin.model.Product;
import com.retail.admin.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductService productService;

    @Autowired
    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<Product> getAll() { return productService.findAll(); }

    @GetMapping("/{id}")
    public Product getById(@PathVariable Long id) { return productService.findById(id); }

    @PostMapping
    public Product create(@RequestBody Product product) { return productService.create(product); }

    @PutMapping("/{id}")
    public Product update(@PathVariable Long id, @RequestBody Product product) { return productService.update(id, product); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { productService.delete(id); }
}
