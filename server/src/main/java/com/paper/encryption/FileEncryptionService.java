
package com.paper.encryption;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.UUID;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileEncryptionService {

	@Value("${exam.encryption.key}")
	private String encryptionKey;

	@Value("${exam.storage.location}")
	private String storageLocation;

	private static final int IV_LENGTH = 12;
	private static final int TAG_LENGTH = 128;
	private static final int KEY_LENGTH = 32;

	/**
	 * Encrypt uploaded PDF using AES-256-GCM.
	 */
	public EncryptedFile encrypt(MultipartFile file) throws Exception {

		// Decode URL-safe Base64 encryption key
		byte[] key = Base64.getUrlDecoder().decode(encryptionKey.trim());

		if (key.length != KEY_LENGTH) {
			throw new IllegalArgumentException("AES-256 key must be exactly 32 bytes");
		}

		// Generate random IV
		byte[] iv = new byte[IV_LENGTH];
		new SecureRandom().nextBytes(iv);

		// Initialize AES-GCM cipher
		Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

		SecretKeySpec secretKey = new SecretKeySpec(key, "AES");

		GCMParameterSpec parameterSpec = new GCMParameterSpec(TAG_LENGTH, iv);

		cipher.init(Cipher.ENCRYPT_MODE, secretKey, parameterSpec);

		// Encrypt file
		byte[] encrypted = cipher.doFinal(file.getBytes());

		// Separate ciphertext and authentication tag
		int tagLength = TAG_LENGTH / 8;

		byte[] cipherText = Arrays.copyOf(encrypted, encrypted.length - tagLength);

		byte[] authTag = Arrays.copyOfRange(encrypted, encrypted.length - tagLength, encrypted.length);

		// Create storage directory
		Path directory = Paths.get(storageLocation);
		Files.createDirectories(directory);

		// Generate unique encrypted file name
		String fileName = UUID.randomUUID() + ".enc";

		Path filePath = directory.resolve(fileName);

		// Store encrypted content
		Files.write(filePath, cipherText);

		return new EncryptedFile(filePath.toString(), Base64.getEncoder().encodeToString(iv),
				Base64.getEncoder().encodeToString(authTag));
	}

	/**
	 * Decrypt encrypted PDF using AES-256-GCM.
	 */
	public byte[] decrypt(String filePath, String ivValue, String authTagValue) throws Exception {

		// Use the same URL-safe Base64 decoder as encryption
		byte[] key = Base64.getUrlDecoder().decode(encryptionKey.trim());

		if (key.length != KEY_LENGTH) {
			throw new IllegalStateException("AES-256 key must be exactly 32 bytes");
		}

		// Decode IV and authentication tag
		byte[] iv = Base64.getDecoder().decode(ivValue);
		byte[] authTag = Base64.getDecoder().decode(authTagValue);

		// Read encrypted file
		byte[] cipherText = Files.readAllBytes(Paths.get(filePath));

		// Combine ciphertext and authentication tag
		byte[] encrypted = new byte[cipherText.length + authTag.length];

		System.arraycopy(cipherText, 0, encrypted, 0, cipherText.length);

		System.arraycopy(authTag, 0, encrypted, cipherText.length, authTag.length);

		// Initialize decryption cipher
		Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

		cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(TAG_LENGTH, iv));

		// Return decrypted PDF bytes
		return cipher.doFinal(encrypted);
	}

	/**
	 * Encrypted file details.
	 */
	public record EncryptedFile(String filePath, String iv, String authTag) {
	}
}
