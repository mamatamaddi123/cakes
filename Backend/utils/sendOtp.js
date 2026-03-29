import { sendEmail } from "../mailer/sendEmail.js";

export const otpStore = {}; // Optional if you're using DB instead

const sendOtp = async (email, otp) => {
  console.log('Sending OTP to:', email);

  if (!email || !otp) {
    throw new Error("Email and OTP are required");
  }

  otpStore[email] = {
    otp,
    expiresAt: Date.now() + 2 * 60 * 1000, // Optional if you're using DB
  };

  await sendEmail(email, otp);
};

export default sendOtp;
