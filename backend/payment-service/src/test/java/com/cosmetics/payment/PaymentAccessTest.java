package com.cosmetics.payment;

import com.cosmetics.common.web.BusinessException;
import com.cosmetics.payment.adapter.in.web.PaymentAccess;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

class PaymentAccessTest {
    @Test
    void orderChecksMustPropagateDenialAndFailClosed() throws Exception {
        AtomicInteger status = new AtomicInteger(200);
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/orders/", exchange -> {
            assertEquals("Bearer access", exchange.getRequestHeaders().getFirst("Authorization"));
            assertNull(exchange.getRequestHeaders().getFirst("X-User-Id"));
            byte[] body = "{\"data\":{\"totalAmount\":123456,\"paymentMethod\":\"VIETQR\",\"status\":\"PENDING_PAYMENT\"}}"
                    .getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(status.get(), body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();
        String url = "http://127.0.0.1:" + server.getAddress().getPort();
        PaymentAccess access = new PaymentAccess(new ObjectMapper(), url, url, false);
        try {
            UUID orderId = UUID.randomUUID();
            assertEquals(401, assertThrows(BusinessException.class,
                    () -> access.order(null, orderId).block(Duration.ofSeconds(8))).getStatusCode());
            PaymentAccess.Order order = access.order("Bearer access", orderId).block(Duration.ofSeconds(8));
            assertNotNull(order);
            assertEquals(new BigDecimal("123456"), order.totalAmount());
            assertEquals("VIETQR", access.gateway(order));
            access.pending(order);
            for (int code : new int[] {401, 403, 404, 500}) {
                status.set(code);
                int expected = code == 500 ? 503 : code;
                assertEquals(expected, assertThrows(BusinessException.class,
                        () -> access.order("Bearer access", orderId).block(Duration.ofSeconds(8))).getStatusCode());
            }
            assertEquals(409, assertThrows(BusinessException.class,
                    () -> access.gateway(new PaymentAccess.Order(BigDecimal.ONE, "COD", "CREATED"))).getStatusCode());
        } finally {
            server.stop(0);
        }
        assertEquals(503, assertThrows(BusinessException.class,
                () -> access.order("Bearer access", UUID.randomUUID()).block(Duration.ofSeconds(8))).getStatusCode());
    }

    @Test
    void sandboxRequiresAdminAndExplicitConfiguration() throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/shops/access", exchange -> {
            int code = "Bearer admin".equals(exchange.getRequestHeaders().getFirst("Authorization")) ? 204 : 403;
            exchange.sendResponseHeaders(code, -1);
            exchange.close();
        });
        server.start();
        String url = "http://127.0.0.1:" + server.getAddress().getPort();
        PaymentAccess disabled = new PaymentAccess(new ObjectMapper(), url, url, false);
        PaymentAccess enabled = new PaymentAccess(new ObjectMapper(), url, url, true);
        try {
            assertEquals(401, assertThrows(BusinessException.class,
                    () -> enabled.sandboxAdmin(null).block(Duration.ofSeconds(8))).getStatusCode());
            assertEquals(403, assertThrows(BusinessException.class,
                    () -> enabled.sandboxAdmin("Bearer buyer").block(Duration.ofSeconds(8))).getStatusCode());
            assertEquals(404, assertThrows(BusinessException.class,
                    () -> disabled.sandboxAdmin("Bearer admin").block(Duration.ofSeconds(8))).getStatusCode());
            assertDoesNotThrow(() -> enabled.sandboxAdmin("Bearer admin").block(Duration.ofSeconds(8)));
        } finally {
            server.stop(0);
        }
    }
}
