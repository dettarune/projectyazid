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
    <div style="font-family: Arial, sans-serif; background-color:#f5f5f5; padding:20px;">
        <div style="max-width:500px; margin:auto; background:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
            
            <div style="background:#912323; color:#ffffff; padding:16px; text-align:center; font-size:18px; font-weight:bold;">
                Account Information
            </div>

            <div style="padding:20px; color:#333;">
                <p>Your account has been created. Here are your login details:</p>

                <div style="background:#f9f9f9; padding:15px; border-radius:6px; border:1px solid #eee;">
                    <p style="margin:8px 0;"><strong>Username:</strong> ${username}</p>
                    <p style="margin:8px 0;"><strong>Password:</strong> ${pw}</p>
                </div>

                <p style="margin-top:20px;">
                    Please keep your credentials safe.
                </p>
            </div>

            <div style="background:#912323; color:#ffffff; text-align:center; padding:10px; font-size:12px;">
                System Notification
            </div>

        </div>
    </div>
    `;

  return sendMail(to, "Informasi Login Akun Anda", htmlContent);
};
