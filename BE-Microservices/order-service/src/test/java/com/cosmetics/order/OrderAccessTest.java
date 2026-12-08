package com.cosmetics.order;

import com.cosmetics.common.web.BusinessException;
import com.cosmetics.order.adapter.in.web.OrderAccess;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

class OrderAccessTest {
    @Test
    void accountFailureMustDenyAccess() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/shops/identity", exchange -> {
            byte[] body = "{}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(503, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();
        String url = "http://127.0.0.1:" + server.getAddress().getPort();
        OrderAccess access = new OrderAccess(null, new ObjectMapper(), url);
        try {
            assertEquals(503, assertThrows(BusinessException.class,
                    () -> access.identity("Bearer test").block(Duration.ofSeconds(8))).getStatusCode());
            assertEquals(401, assertThrows(BusinessException.class,
                    () -> access.identity(null).block(Duration.ofSeconds(8))).getStatusCode());
        } finally {
            server.stop(0);
        }
        assertEquals(503, assertThrows(BusinessException.class,
                () -> access.identity("Bearer test").block(Duration.ofSeconds(8))).getStatusCode());
    }
}
