package com.cosmetics.catalog.adapter.out.account;

import com.cosmetics.common.web.ShopAccessClient;
import jakarta.inject.Singleton;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@Singleton
public class ShopOwnership extends ShopAccessClient {
    public ShopOwnership(@ConfigProperty(name = "account.url", defaultValue = "http://localhost:8081") String accountUrl) {
        super(accountUrl);
    }
}
