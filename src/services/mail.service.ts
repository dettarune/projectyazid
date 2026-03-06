import logger from "../configs/logger.config";
import { transporter } from "../configs/mail.config";
import { createError } from "../exceptions/error.exception";

export const sendMail = async (
  to: string,
  subject: string,
  htmlContent: any,
) => {
  try {
    const mailOption = {
      from: process.env.GMAIL_USER,
      to,
      subject,
      html: htmlContent,
    };

    await transporter.sendMail(mailOption);

    logger.info(`Email send to: ${to}`);
  } catch (err: any) {
    logger.error(`Node mailer error ${err.message}`);
    throw createError("failed", 500, "Gagal mengirim email");
  }
};

export const sendUserCredential = async (
  username: string,
  pw: string,
  to: string,
) => {
  const htmlContent = `
  <div style="font-family: Arial, Helvetica, sans-serif; background:#f4f6f8; padding:30px;">
  <div style="max-width:480px; margin:auto; background:#ffffff; border-radius:8px; 
              box-shadow:0 4px 12px rgba(0,0,0,0.08); overflow:hidden;">

    <div style="background:#912323; padding:16px; text-align:center;">
      <span style="color:#ffffff; font-size:18px; font-weight:600;">
        Account Information
      </span>
    </div>

    <div style="padding:24px; color:#333333; font-size:14px; line-height:1.6;">
      <p style="margin-top:0;">
        Your account has been successfully created. Below are your login details:
      </p>

      <div style="background:#fafafa; border:1px solid #eaeaea; border-radius:6px; padding:16px; margin:18px 0;">
        <p style="margin:6px 0;"><strong>Username:</strong> ${username}</p>
        <p style="margin:6px 0;"><strong>Password:</strong> ${pw}</p>
      </div>

      <p style="margin-bottom:0;">
        Please keep your credentials secure and do not share them with anyone.
      </p>
    </div>

    <div style="background:#f7f7f7; text-align:center; padding:12px; font-size:12px; color:#777;">
      System Notification
    </div>

  </div>
</div>
    `;

  return sendMail(to, "Informasi Login Akun Anda", htmlContent);
};
