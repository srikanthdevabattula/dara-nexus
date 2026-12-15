package com.paper;

import java.security.SecureRandom;
import java.util.Base64;

public class GenerateKey {

    public static void main(String[] args) {

        byte[] key = new byte[32];

        new SecureRandom().nextBytes(key);

        String encodedKey = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(key);

        System.out.println(encodedKey);
    }
}