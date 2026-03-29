import db from '../db/config.js';
import nodemailer from 'nodemailer';

export const subscribeNewsletter = async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const [existing] = await db.query(
      'SELECT * FROM newsletter_subscribers WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: 'Already subscribed' });
    }

  
    const [result] = await db.query(
      'INSERT INTO newsletter_subscribers (email) VALUES (?)',
      [email]
    );

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,       
        pass: process.env.SMTP_PASSWORD          
      }
    });

    const mailOptions = {
      from: 'lavetimadhavilatha@gmail.com',
      to: email,
      subject: 'Thanks for subscribing!',
      html: `
  <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
    <h2 style="color: #2d6a4f;">🎉 Welcome to Organic Delights!</h2>
    <p>Hi there,</p>

    <p>Thank you for subscribing to our newsletter! We're delighted to have you join our community of wellness-focused, health-conscious individuals.</p>

    <p>At <strong>Organic Delights</strong>, we are passionate about delivering nature’s goodness straight to your doorstep — from wholesome food to nourishing hair and skin care products.</p>

    <p>Here's what you can expect as a subscriber:</p>
    <ul>
      <li>🍃 Exclusive offers on our organic groceries and natural body care collections</li>
      <li>🧖‍♀️ Expert tips on maintaining glowing skin and healthy, shiny hair — naturally</li>
      <li>🛍️ Early access to product launches, limited-edition bundles, and seasonal sales</li>
      <li>🧑‍🍳 Clean-eating recipes and natural beauty DIYs using ingredients you trust</li>
      <li>📢 Sustainable living updates, eco-conscious practices, and wellness guides</li>
    </ul>

    <p>All our products are free from harsh chemicals, parabens, and synthetic additives — crafted with care for your body, mind, and the planet.</p>

    <p>We promise to deliver valuable content and never spam your inbox.</p>

    <p>If you have any questions or feedback, feel free to reply to this email. We'd love to hear from you!</p>

    <p>Stay naturally beautiful and healthy,</p>
    <p><strong>The Organic Delights Team 🌿</strong></p>

    <hr style="margin-top: 30px;">
    <small style="color: #888;">If you didn’t subscribe to this newsletter, you can safely ignore this email.</small>
  </div>
`


    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message: 'Subscribed and confirmation email sent',
      subscriber: {
     
        email
      }
    });

  } catch (err) {
    console.error("Newsletter error:", err);
    res.status(500).json({ message: 'Subscription failed', error: err.message });
  }
};
