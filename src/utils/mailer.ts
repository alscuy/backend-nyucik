import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOTPEmail = async (to: string, otp: string) => {
  const mailOptions = {
    from: `"Nyucik Laundry" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Nyucik Account Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; background: #f4f6f8; color: #222; padding: 40px; text-align: center;">
        <h2 style="color:#0b7285;">Verify Your Nyucik Email</h2>
        <p>Use the code below to activate your laundry account:</p>
        <h1 style="font-size: 48px; letter-spacing: 10px; background: #0b7285; color: #fff; display: inline-block; padding: 10px 24px; border-radius: 8px;">${otp}</h1>
        <p>This code expires in <b>5 minutes</b> and can only be used <b>once</b>. Don't share it with anyone.</p>
      </div>
    `,
  };
  await transporter.sendMail(mailOptions);
};
