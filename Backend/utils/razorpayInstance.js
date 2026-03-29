import Razorpay from 'razorpay';
import dotenv from 'dotenv';

dotenv.config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export default razorpay;
console.log("Loaded Razorpay Key:", process.env.RAZORPAY_KEY_ID);
console.log("Loaded Razorpay Secret:", process.env.RAZORPAY_KEY_SECRET);
