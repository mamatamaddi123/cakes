import nodemailer from 'nodemailer'; 
import dotenv from 'dotenv';

dotenv.config();

export const transporter = nodemailer.createTransport({
    secure: true,
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
    }
});

// transporter.verify((error, success)=>{
//     if(error){
//         console.log('smtp is error',error);
//     }else{
//         console.log('Ready for send emails');
//     }
// })

export const sendEmail = async (email,otp) =>{
    const mailOptions = {
        from: `"vasmiGroup.com"<${process.env.SMTP_USER}>`,
        to: email,
        subject: "verify your OTP",
        html:`
       <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title> Reset Password OTP</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fff8e7; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding: 30px 0; background-color: #fff8e7;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(139, 69, 19, 0.15);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(90deg, #ff9933, #e65100); padding: 25px; text-align: center; color: #fff; border-radius: 12px 12px 0 0;">
              <h1 style="margin: 0; font-size: 26px; letter-spacing: 1px;">🙏 Pooja Mandir</h1>
            </td>
          </tr>
          
          <!-- Body -->
          <tr>
            <td style="padding: 30px;">
              <h2 style="color: #b71c1c; margin-bottom: 15px;">Reset Your Password</h2>
              <p style="font-size: 16px; color: #5a4634; margin: 0 0 15px;">
                Namaste,
              </p>
              <p style="font-size: 16px; color: #5a4634; margin: 0 0 25px;">
                You requested to reset your password. Please use the OTP below to continue your journey with blessings:
              </p>
              
              <!-- OTP -->
              <p style="text-align: center; margin: 35px 0;">
                <span style="font-size: 38px; color: #d32f2f; font-weight: bold; letter-spacing: 6px; background: #fff3cd; padding: 12px 25px; border-radius: 8px; border: 1px dashed #ff9800;">
                  ${otp}
                </span>
              </p>
              
              <p style="font-size: 14px; color: #7b6f5a; margin: 0 0 20px;">
                This OTP is valid for <strong>2 minutes</strong>. If you did not request a password reset, kindly ignore this message.
              </p>
              <p style="font-size: 14px; color: #7b6f5a; margin-top: 40px;">
                With Blessings,<br>
                <strong>Pooja Mandir Support</strong>
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #fff3e0; text-align: center; padding: 20px; font-size: 12px; color: #6d4c41; border-radius: 0 0 12px 12px;">
              &copy; 2025 Pooja Mandir. All rights reserved with blessings. 🌸
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>

`,
    };
    await transporter.sendMail(mailOptions);
    
}