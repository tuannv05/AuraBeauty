package com.cosmetics.payment;

import com.cosmetics.payment.domain.WebhookSignatureVerifier;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WebhookSignatureVerifierTest {

    private static final String SECRET = "aura-sandbox-hmac-secret-2026";
    private static final UUID ORDER_ID = UUID.fromString("11111111-2222-3333-4444-555555555555");

    @Test
    void shouldVerifyValidSignatureRegardlessOfTrailingZeroes() {
        String sig = WebhookSignatureVerifier.computeSignature(
                SECRET, "momo", ORDER_ID, new BigDecimal("250000"), "success"
        );
        assertTrue(WebhookSignatureVerifier.verify(
                SECRET, "MOMO", ORDER_ID, new BigDecimal("250000.00"), "SUCCESS", sig
        ));
    }

    @Test
    void shouldRejectTamperedAmount() {
        String sig = WebhookSignatureVerifier.computeSignature(
                SECRET, "VIETQR", ORDER_ID, new BigDecimal("250000"), "SUCCESS"
        );
        assertFalse(WebhookSignatureVerifier.verify(
                SECRET, "VIETQR", ORDER_ID, new BigDecimal("1000"), "SUCCESS", sig
        ));
    }

    @Test
    void shouldRejectWrongSecret() {
        String sig = WebhookSignatureVerifier.computeSignature(
                SECRET, "VNPAY", ORDER_ID, new BigDecimal("150000"), "SUCCESS"
        );
        assertFalse(WebhookSignatureVerifier.verify(
                "wrong-secret", "VNPAY", ORDER_ID, new BigDecimal("150000"), "SUCCESS", sig
        ));
    }

    @Test
    void shouldRejectNullOrBlankSignature() {
        assertFalse(WebhookSignatureVerifier.verify(
                SECRET, "MOMO", ORDER_ID, new BigDecimal("150000"), "SUCCESS", null
        ));
        assertFalse(WebhookSignatureVerifier.verify(
                SECRET, "MOMO", ORDER_ID, new BigDecimal("150000"), "SUCCESS", "   "
        ));
    }
}
