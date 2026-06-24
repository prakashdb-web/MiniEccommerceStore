package com.ecommerce.store;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the Mini E-Commerce Store backend.
 *
 * Bootstraps the embedded server and the Spring application context,
 * wiring together the controller -> service -> repository layers
 * defined under com.ecommerce.store.*
 */
@SpringBootApplication
public class EcommerceStoreApplication {

    public static void main(String[] args) {
        SpringApplication.run(EcommerceStoreApplication.class, args);
    }
}
