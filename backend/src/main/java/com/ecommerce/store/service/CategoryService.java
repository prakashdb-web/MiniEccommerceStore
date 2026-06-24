package com.ecommerce.store.service;

import com.ecommerce.store.dto.CategoryDTO;

import java.util.List;

public interface CategoryService {

    List<CategoryDTO> getAllCategories();

    CategoryDTO createCategory(CategoryDTO request);
}
