import { Email } from "@convex-dev/auth/providers/Email";
import axios from "axios";
import { RandomReader, generateRandomString } from "@oslojs/crypto/random";

export const emailOtp = Email({
  id: "email-otp",
  maxAge: 60 * 15, // 15 minutes
  // This function can be asynchronous
  async generateVerificationToken() {
    const random: RandomReader = {
      read(bytes: Uint8Array) {
        crypto.getRandomValues(bytes);
      },
    };
    const alphabet = "0123456789";
    return generateRandomString(random, alphabet, 6);
  },
  async sendVerificationRequest({ identifier: email, token }) {
    console.log(`[Voltida Auth] OTP for ${email}: ${token}`);
    try {
      const endpoint =
        process.env.AUTH_OTP_ENDPOINT || "https://auth.YOUR AUTH ENDPOINT.app/";
      await axios.post(
        endpoint,
        {
          to: email,
          otp: token,
          appName: process.env.APP_NAME || "Voltida",
        },
        {
          headers: {
            "x-api-key":
              process.env.AUTH_OTP_API_KEY ||
              "fb_email_2crN1hqIArZP2bEfvjp5Qik4",
          },
        },
      );
    } catch (error) {
      console.warn(
        "[Voltida Auth] Remote OTP gateway notification warning:",
        error,
      );
    }
  },
});
