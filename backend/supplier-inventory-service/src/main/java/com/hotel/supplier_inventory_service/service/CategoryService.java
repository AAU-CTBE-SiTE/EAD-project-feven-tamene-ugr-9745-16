package com.hotel.supplier_inventory_service.service;

import com.hotel.supplier_inventory_service.entity.Category;
import com.hotel.supplier_inventory_service.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityNotFoundException;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public Category createCategory(Category category) {
        if (categoryRepository.existsByName(category.getName())) {
            throw new IllegalStateException(
                    "Category already exists: " + category.getName()
            );
        }

        return categoryRepository.save(category);
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Category not found with ID: " + id
                        )
                );
    }

    public Category updateCategory(Long id, Category updatedCategory) {
        Category existingCategory = getCategoryById(id);

        if (!existingCategory.getName().equals(updatedCategory.getName())
                && categoryRepository.existsByName(updatedCategory.getName())) {
            throw new IllegalStateException(
                    "Category already exists: " + updatedCategory.getName()
            );
        }

        existingCategory.setName(updatedCategory.getName());

        return categoryRepository.save(existingCategory);
    }

    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);
        categoryRepository.delete(category);
    }
}
