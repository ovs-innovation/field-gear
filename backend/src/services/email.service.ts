import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  attachments?: {
    filename: string;
    content: Buffer | Uint8Array;
    contentType?: string;
  }[];
}): Promise<{ configured: boolean; sent: boolean; message: string }> {
  if (!isSmtpConfigured()) {
    return {
      configured: false,
      sent: false,
      message:
        "SMTP email service is not configured yet (set SMTP_HOST, SMTP_USER, SMTP_PASS).",
    };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "Field Gear <noreply@fieldgearsports.com>",
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
    attachments: options.attachments?.map((att) => ({
      filename: att.filename,
      content: Buffer.from(att.content),
      contentType: att.contentType,
    })),
  });

  return {
    configured: true,
    sent: true,
    message: `Email delivered to ${options.to}`,
  };
}
