import { createTransporter } from '../config/mailer.js';

export async function sendEmail({ to, subject, text, html }) {
  if (!to) return { skipped: true, reason: 'No recipient provided' };

  const transporter = createTransporter();
  if (!transporter) {
    return { skipped: true, reason: 'SMTP not configured' };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'Saylani Mass IT Hub <noreply@saylani.edu.pk>',
      to,
      subject,
      text,
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Email delivery warning: ${error.message}`);
    return { sent: false, error: error.message };
  }
}
