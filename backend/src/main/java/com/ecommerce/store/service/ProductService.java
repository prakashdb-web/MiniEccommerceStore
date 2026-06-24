package com.ecommerce.store.service;

import com.ecommerce.store.dto.ProductDTO;
import com.ecommerce.store.dto.ProductRequestDTO;

import java.util.List;

public interface ProductService {

    List<ProductDTO> getAllProducts();

    List<ProductDTO> getProductsByCategory(Long categoryId);

    ProductDTO getProductById(Long id);

    ProductDTO createProduct(ProductRequestDTO request);

    ProductDTO updateProduct(Long id, ProductRequestDTO request);

    void deleteProduct(Long id);
}
