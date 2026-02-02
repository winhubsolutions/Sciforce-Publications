
import nodemailer from "nodemailer";

/**
 * Interface for email sending options
 */
export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
  replyTo?: string;
}

/**
 * Generic function to send an email using SMTP (Nodemailer).
 * If SMTP settings are not provided, it logs to console.
 */
export async function sendEmail(options: SendEmailOptions) {
  const from = options.from || process.env.EMAIL_FROM || "noreply@sciforce.org";
  const { to, subject, text, html, replyTo } = options;

  // Check if SMTP is configured
  const isSmtpConfigured = 
    process.env.SMTP_HOST && 
    process.env.SMTP_USER && 
    process.env.SMTP_PASS;

  if (!isSmtpConfigured) {
    console.log("--- EMAIL MOCK (Configure SMTP in .env for real emails) ---");
    console.log(`To: ${Array.isArray(to) ? to.join(", ") : to}`);
    console.log(`From: ${from}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text || html}`);
    console.log("----------------------------------------------------------");
    return { success: true, message: "Email logged to console (mocked)" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_PORT === "465", // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
          rejectUnauthorized: false // Often needed for some SMTP servers
      }
    });

    const info = await transporter.sendMail({
      from,
      to: Array.isArray(to) ? to.join(",") : to,
      subject,
      text: text || "",
      html: html || text || "",
      replyTo,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Nodemailer SMTP Error:", error);
    return { success: false, error };
  }
}

/**
 * Sends a contact form submission notification to the site administrator.
 */
export async function sendContactFormNotification(data: {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  recipientEmail: string;
}) {
  const adminSubject = `[Contact Form] ${data.subject} from ${data.firstName} ${data.lastName}`;
  const body = `
    Name: ${data.firstName} ${data.lastName}
    Email: ${data.email}
    Subject: ${data.subject}
    
    Message:
    ${data.message}
  `;

  return sendEmail({
    to: data.recipientEmail,
    subject: adminSubject,
    text: body,
    replyTo: data.email,
  });
}
