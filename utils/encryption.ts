/**
 * Simple encryption/decryption for localStorage
 * Note: This is basic obfuscation, not secure encryption
 */

const SECRET_KEY = 'sothuchiapp2025';

/**
 * Simple XOR cipher for obfuscation
 */
export const encrypt = (text: string): string => {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(text.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
  }
  return btoa(result); // Base64 encode
};

/**
 * Decrypt XOR cipher
 */
export const decrypt = (encrypted: string): string => {
  try {
    const decoded = atob(encrypted); // Base64 decode
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(decoded.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
    }
    return result;
  } catch {
    return '';
  }
};

/**
 * Hash PIN for storage
 */
export const hashPIN = (pin: string): string => {
  // Simple hash (not cryptographically secure, but OK for local use)
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString(36);
};

/**
 * Verify PIN
 */
export const verifyPIN = (pin: string, hashedPIN: string): boolean => {
  return hashPIN(pin) === hashedPIN;
};

/**
 * Hash password for admin
 */
export const hashPassword = (password: string): string => {
  const saltedPassword = password + SECRET_KEY;
  let hash = 0;
  for (let i = 0; i < saltedPassword.length; i++) {
    const char = saltedPassword.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
};

/**
 * Verify password
 */
export const verifyPassword = (password: string, hashedPassword: string): boolean => {
  return hashPassword(password) === hashedPassword;
};

