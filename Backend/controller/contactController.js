import db from '../db/config.js';
import nodemailer from 'nodemailer';

export const submitContactForm = async (req, res) => {
  const { full_name, email, phone, subject, message, inquiry_type } = req.body;

  if (!full_name || !email || !subject || !message || !inquiry_type) {
    return res.status(400).json({ success: false, message: "Please fill in all required fields." });
  }

  try {
    await db.execute(
      "INSERT INTO pooja_contact (full_name, email, phone, subject, message, inquiry_type) VALUES (?, ?, ?, ?, ?, ?)",
      [full_name, email, phone, subject, message, inquiry_type]
    );

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,       
        pass: process.env.SMTP_PASSWORD          
      }
    });

    const mailOptions = {
      from: ' <process.env.SMTP_USER>',
      to:`"vasmiGroup.com"<${process.env.SMTP_USER}>`,        
      subject: `New Contact Message: ${subject}`,
      html: `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #f9f9f9;">
    <h2 style="color: #2c3e50;">📬 New Contact Message</h2>

    <p style="font-size: 16px; color: #555;">
      You received a new message via your website's <strong>Contact Us</strong> form.
    </p>

    <hr style="border: none; border-top: 1px solid #ddd;" />

    <table style="width: 100%; margin-top: 15px; font-size: 16px; color: #333;">
      <tr>
        <td style="padding: 8px 0;"><strong>Name:</strong></td>
        <td>${full_name}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0;"><strong>Email:</strong></td>
        <td>${email}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0;"><strong>Phone:</strong></td>
        <td>${phone}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0;"><strong>what's this about:</strong></td>
        <td>${inquiry_type}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0;"><strong>Subject:</strong></td>
        <td>${subject}</td>
      </tr>
    </table>

    <div style="margin-top: 20px;">
      <h3 style="color: #34495e;">📨 Message:</h3>
      <p style="padding: 10px; background-color: #fff; border-radius: 5px; border: 1px solid #ddd;">
        ${message}
      </p>
    </div>

    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />

    <p style="font-size: 14px; color: #777;">
      This message was submitted on your website by a user. Please respond accordingly.
    </p>
  </div>
`

    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({ message: 'Message submitted and email sent successfully!' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};
