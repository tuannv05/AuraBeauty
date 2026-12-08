package com.cosmetics.gateway.filter;

import jakarta.enterprise.context.ApplicationScoped;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@ApplicationScoped
public class RateLimiter {
    private static final long WINDOW_MILLIS = 60_000L;

    public record RateLimitResult(boolean allowed, int limit, int remaining, long retryAfterSeconds) {}

    private static final class WindowCounter {
        volatile long windowStartMillis;
        final AtomicInteger count = new AtomicInteger(0);

        WindowCounter(long windowStartMillis) {
            this.windowStartMillis = windowStartMillis;
        }
    }

    private final ConcurrentHashMap<String, WindowCounter> counters = new ConcurrentHashMap<>();

    public RateLimitResult check(String clientIp, String path) {
        String bucket = resolveBucket(path);
        int limit = resolveLimit(bucket);
        String key = (clientIp != null && !clientIp.isBlank() ? clientIp : "unknown") + ":" + bucket;
        long now = System.currentTimeMillis();

        if (counters.size() > 5000) {
            counters.entrySet().removeIf(e -> (now - e.getValue().windowStartMillis) > WINDOW_MILLIS * 2);
        }

        WindowCounter counter = counters.computeIfAbsent(key, k -> new WindowCounter(now));
        synchronized (counter) {
            if (now - counter.windowStartMillis >= WINDOW_MILLIS) {
                counter.windowStartMillis = now;
                counter.count.set(0);
            }
            int current = counter.count.incrementAndGet();
            if (current <= limit) {
                return new RateLimitResult(true, limit, Math.max(0, limit - current), 0L);
            }
            long retryAfter = Math.max(1L, (WINDOW_MILLIS - (now - counter.windowStartMillis) + 999L) / 1000L);
            return new RateLimitResult(false, limit, 0, retryAfter);
        }
    }

    private String resolveBucket(String path) {
        if (path == null) return "default";
        if (path.startsWith("/api/auth/")) return "auth";
        if (path.startsWith("/api/orders")) return "orders";
        if (path.startsWith("/api/advisor")) return "advisor";
        return "default";
    }

    private int resolveLimit(String bucket) {
        return switch (bucket) {
            case "auth" -> 30;
            case "orders", "advisor" -> 60;
            default -> 300;
        };
    }
}
