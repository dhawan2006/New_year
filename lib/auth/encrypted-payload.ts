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
  salt: "idBH77NH0CUyf1e792XueA==",
  iv: "+wApa56k3VKkwdtE",
  ciphertext: "96Wl08HpAxNqXDycQFfMeOwkeBAhDkLGjcsdbmhgsGdx8hXVWb5G42bv36HiiZ2aAxqoapd70d7GoMU/ZAI6rMd+foVKi1gedyHEURJInjyCr/dJexwlJ1fMrOr0UrVhODF5f1V8Z+CpT9EWGtDZtirSPWJ1MME4LZtXbEiHIi5t2WgmkqXLr0rDOL5mRNPhHlbl8dOPU8sFiaDpm7VPMkxDXikdrH/He1hs5b8viYvuWmYPvvvkU09VwBXXr5H88rYcucx98dgmAYb0AlwFYupcCFAY4c+6slCAZHJEutDAt/JJbMkqfNC58nPMx7AYrLaTMDAaRs7nvnUHAPSd3E+f6rF+GJl57rCygdsA/QJafEdLyxm1Z9FX5czMl69D0NeimPNchrkYVB+Znx4Lp0Gwh3vHYlA2saoWbvuczzUgSncVeIP/NI5gffsXTbo/1kPFxCRBy4WnT5fe8jjqKZY70Vq3fK9unmQj3GwHLurNk1X3K/8Dq+MdKP++H8URtqwJqBNs94os+z5jIktw1hMIk8FSfAXSIGgpi2fwZ9KQayTjMKRutC0rpCi3dw/mvkpo06xMliFKIg+NRV0xy3N18nebWqHOf8UFy1z6wXHvcfsQ8GAPa0jG6RPp4d6UZtag7ltu4GqKlHvoW7Y3H2twnqyDAU/UkLGXTE+soaEbFMwMwFRzSvn9D0WAdLGOcmjX/hFF3xTcKP/EUuzNWIhjKwZQKLA46cjRkMzHulV32sG9dZxtSToZ6YAuXJdwEUu3D7alCNmmOWDiJPdAO55fRtoDFngw2tz2zjWBxCeljFKI39gO4Zh5+8HJdisUB0wHxTuHPm4pwfRfwQoXO0QY+Q3wStfOMKhghsPzTXxD0OBQMPDcoyPwt6GMuZKNp3RpaUKPFXNR7mJdiQmR4Wn/MHiAn8PvpfuqLvxvyZPk0/pqeSZotyFl1tRK/MI33DUNjJ4RiSCQ1ijB91bmQN75Tg/QCbYCdqnmehA50SZfef3brG9iQHgbLEsNXcNI9+TaLkvaydquvg==",
};
