package com.cosmetics.payment.domain;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.UUID;

/**
 * Pure domain verifier for HMAC-SHA256 signed payment gateway webhooks.
 */
public final class WebhookSignatureVerifier {
    private static final String HMAC_ALGORITHM = "HmacSHA256";

    private WebhookSignatureVerifier() {
    }

    public static String buildCanonicalPayload(String gateway, UUID orderId, BigDecimal amount, String status) {
        String gw = gateway != null && !gateway.isBlank() ? gateway.trim().toUpperCase() : "MOMO";
        String oid = orderId != null ? orderId.toString() : "";
        String amt = amount != null ? amount.stripTrailingZeros().toPlainString() : "0";
        String st = status != null && !status.isBlank() ? status.trim().toUpperCase() : "SUCCESS";
        return gw + "|" + oid + "|" + amt + "|" + st;
    }

    public static String computeSignature(String secret, String gateway, UUID orderId, BigDecimal amount, String status) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalArgumentException("Webhook secret must not be blank");
        }
        String canonical = buildCanonicalPayload(gateway, orderId, amount, status);
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), HMAC_ALGORITHM));
            byte[] digest = mac.doFinal(canonical.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Failed to compute HMAC-SHA256 webhook signature", e);
        }
    }

    public static boolean verify(String secret, String gateway, UUID orderId, BigDecimal amount, String status, String signature) {
        if (secret == null || secret.isBlank() || signature == null || signature.isBlank()) {
            return false;
        }
        String expected = computeSignature(secret, gateway, orderId, amount, status);
        byte[] expectedBytes = expected.getBytes(StandardCharsets.UTF_8);
        byte[] providedBytes = signature.trim().toLowerCase().getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(expectedBytes, providedBytes);
    }
}
