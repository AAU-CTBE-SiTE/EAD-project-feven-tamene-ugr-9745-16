package com.hotel.supplier_inventory_service;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI supplierInventoryOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("HOVENTRA Supplier and Inventory API")
                        .version("1.0.0"))
                .addServersItem(new Server()
                        .url("http://localhost:8080")
                        .description("HOVENTRA API Gateway"));
    }
}
