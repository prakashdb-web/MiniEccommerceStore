package com.ecommerce.store.config;

import com.ecommerce.store.entity.Category;
import com.ecommerce.store.entity.Product;
import com.ecommerce.store.repository.CategoryRepository;
import com.ecommerce.store.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Populates a handful of categories and products on application startup,
 * but only if the catalog is empty. Lets the frontend render a real grid
 * immediately after `mvn spring-boot:run`, without a manual seed step.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) {
            return;
        }

        Category electronics = categoryRepository.save(Category.builder().name("Electronics").build());
        Category fashion = categoryRepository.save(Category.builder().name("Fashion").build());
        Category home = categoryRepository.save(Category.builder().name("Home & Living").build());
        Category books = categoryRepository.save(Category.builder().name("Books").build());

        productRepository.save(Product.builder()
                .name("Wireless Headphones")
                .description("Over-ear noise-cancelling headphones with 30h battery life.")
                .price(new BigDecimal("89.99"))
                .stock(25)
                .imageUrl("https://picsum.photos/seed/headphones/500/500")
                .category(electronics)
                .build());

        productRepository.save(Product.builder()
                .name("Smartwatch Pro")
                .description("AMOLED display, heart-rate tracking, 7-day battery.")
                .price(new BigDecimal("149.50"))
                .stock(15)
                .imageUrl("https://picsum.photos/seed/smartwatch/500/500")
                .category(electronics)
                .build());

        productRepository.save(Product.builder()
                .name("Mechanical Keyboard")
                .description("Hot-swappable switches, RGB backlight, aluminum frame.")
                .price(new BigDecimal("64.00"))
                .stock(40)
                .imageUrl("https://picsum.photos/seed/keyboard/500/500")
                .category(electronics)
                .build());

        productRepository.save(Product.builder()
                .name("Classic Denim Jacket")
                .description("Mid-wash denim jacket with a relaxed fit.")
                .price(new BigDecimal("54.99"))
                .stock(30)
                .imageUrl("https://picsum.photos/seed/denimjacket/500/500")
                .category(fashion)
                .build());

        productRepository.save(Product.builder()
                .name("Leather Sneakers")
                .description("Hand-finished leather sneakers with a cushioned sole.")
                .price(new BigDecimal("79.00"))
                .stock(20)
                .imageUrl("https://picsum.photos/seed/sneakers/500/500")
                .category(fashion)
                .build());

        productRepository.save(Product.builder()
                .name("Ceramic Pour-Over Set")
                .description("Hand-glazed ceramic dripper with matching carafe.")
                .price(new BigDecimal("38.50"))
                .stock(18)
                .imageUrl("https://picsum.photos/seed/pourover/500/500")
                .category(home)
                .build());

        productRepository.save(Product.builder()
                .name("Linen Throw Blanket")
                .description("Pre-washed European linen, breathable year-round weave.")
                .price(new BigDecimal("45.00"))
                .stock(22)
                .imageUrl("https://picsum.photos/seed/throwblanket/500/500")
                .category(home)
                .build());

        productRepository.save(Product.builder()
                .name("Atomic Habits")
                .description("A practical guide to building good habits and breaking bad ones.")
                .price(new BigDecimal("16.99"))
                .stock(50)
                .imageUrl("https://picsum.photos/seed/atomichabits/500/500")
                .category(books)
                .build());

        productRepository.save(Product.builder()
                .name("Clean Code")
                .description("A handbook of agile software craftsmanship.")
                .price(new BigDecimal("32.00"))
                .stock(35)
                .imageUrl("https://picsum.photos/seed/cleancode/500/500")
                .category(books)
                .build());
    }
}
