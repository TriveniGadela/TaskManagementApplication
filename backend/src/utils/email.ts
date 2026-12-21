import { Resend } from 'resend';
import { env } from '../config/env';

const resend = new Resend(env.RESEND_API_KEY);

export async function sendPasswordResetEmail(toEmail: string, resetToken: string) {
  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  try {
    await resend.emails.send({
      from: 'TaskFlow <onboarding@resend.dev>',
      to: toEmail,
      subject: 'Reset your TaskFlow password',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto">
          <h2 style="color:#6847db">Reset your password</h2>
          <p>Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
          <a href="${resetUrl}"
             style="display:inline-block;padding:12px 24px;background:#6847db;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">
            Reset Password
          </a>
          <p style="color:#888;font-size:13px">If you didn't request this, you can safely ignore this email.</p>
          <p style="color:#888;font-size:13px">Or copy this link: ${resetUrl}</p>
        </div>
      `,
    });
  } catch (err) {
    console.error('Resend error:', err);
    throw err;
  }
}
