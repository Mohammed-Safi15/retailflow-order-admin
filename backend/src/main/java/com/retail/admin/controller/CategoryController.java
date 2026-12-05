package com.retail.admin.controller;

import com.retail.admin.model.Category;
import com.retail.admin.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    private final CategoryService categoryService;

    @Autowired
    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<Category> getAll() { return categoryService.findAll(); }

    @GetMapping("/{id}")
    public Category getById(@PathVariable Long id) { return categoryService.findById(id); }

    @PostMapping
    public Category create(@RequestBody Category category) { return categoryService.create(category); }

    @PutMapping("/{id}")
    public Category update(@PathVariable Long id, @RequestBody Category category) { return categoryService.update(id, category); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { categoryService.delete(id); }
}
