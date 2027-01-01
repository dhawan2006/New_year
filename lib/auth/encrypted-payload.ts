// AES-256-GCM encrypted Stage 2 payload derived via PBKDF2-SHA-256 (600000 iterations).
// Neither the credentials nor the unlocked message are stored in plaintext in this bundle.
export interface EncryptedPayload {
  v: 1;
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export const ENCRYPTED_STAGE2_PAYLOAD: EncryptedPayload = {
  v: 1,
  iterations: 600000,
  salt: "RjN/CDhnVPXYDbjDKSvRdg==",
  iv: "WSD7TDw++1dCzGmr",
  ciphertext: "04xy2Nr+ZhuY2CyJv1SbxGBDbgOfZ2R/sLx/YLzTZa0x4R0RLfraYOERaQxYlWqwV7cDSB0AplJU5rw+oRaqEH3WKxe8q8/QjxpdX9qJbnHtBVeGn5v7bk6VyZ9dA2G2ZfFhu9sMjSf9usFrsPsaNxBqC+x75Rhdvt+7RBcJMQKlSAnHJP9HYtoODoqUgP+iRA7mVidzuuD+UTv/cFYKduwDNYjikfSf/7EmQ1S6VmMpOteg3SDz9EyFAV+xphgYiX5a1ByNUXDWh/JTnq0BP7mzszsmRhSa4dbWXlmeXjx7j57Ma597G/m89V/iCygLFDVgVkxhQQHJPrS07Q1aicDOQs8DTMk5cdJ0+rhLKhm3xeUSC3wMxzTPQT2RQQcnRRfLwxMAPrYspHaHcIlpTyAj6hPo1Q2N4nFJupL1SFS5ZY5b+uJABF9soa/McCssIT2Xy7Ut67L//zNBkuCQWVxd7TaaNEKsI+bj9X6X2bjqNFohFgYFmDC4C+bt3qSz/LFBTfZSDBf+34yMiKyto9L7/7qh4Zqi2n78HH6l9aVHfbrIiHcUJurzW2uJuWnesuWOq+v7JvZfUeb5rdvGhbxO0VQAv+s/HZO7zopFXHLn952YMXUglykOXM+wu7GlrDEzr7H6NHiBf0G7PS1xJ3yB+N7eZrKMCqIs1FswVLY3DKIUygJzJ1mUMsHmZ2syTy4nUF95guonqI/s7E521Whi/jIQKs1RmyWZZ4NDUarL2Ax6KBvhsp1Xa1atLm9Helqak1EBCz/GqcN2wou/NScFMzlxCb8PVqJZIhb4hwDSmpoLXFTaDqnxqEI4nCPYVZ93ZvylejjiDhFaOUZLbtO2//CVkPwsr7q2Bo/+xekMzu3USX1GYE+EJSCxOCcrgkDGk7TCjK7RzskeIwc8aItrPOS4CWEmCZqAt22MtenSr+hJSU5NoNBce5Un4/ZZmQot5gD1zP5osAfK0AfGCNlBdRY85Rhrka+3/uwRvYfFQZXR5fQdbtA5mFVyZRGpEnF+YtS5TOzG1iDkzxD36Li1J/O/QtViYEccdeoSF82O2qcofZGt5po442nseOSp8OsU/HCHSrsD0YO3dQwzDipr8GJ9qk6unLqWa4di1VFI4vTXd9YHjz1lTHxPochfOllMj8rw61byPrVjyjM03xYWRJaVfAFebhiBmbYnmmFsjeoYXPHYIhyWRJYEwU/xFj9RizaDZQu2wE4=",
};
