package com.ecommerce.store.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * The frontend is plain static files (served e.g. via VS Code "Live Server"
 * or `python -m http.server` on a different port than the API), so the
 * browser treats every fetch() call as cross-origin. This opens up the
 * /api/** surface for local development.
 *
 * For a real production deployment, replace allowedOrigins("*") with the
 * exact origin(s) the frontend is served from.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }
}
