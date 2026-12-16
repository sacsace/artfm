import nodemailer from "nodemailer";
import type { Inquiry } from "./content";

const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM, MAIL_TO } = process.env;
export const mailConfigured = !!(SMTP_HOST && SMTP_USER && SMTP_PASS && SMTP_FROM && MAIL_TO);
export async function notify(row: Inquiry): Promise<Inquiry["mail"]> {
  if (!mailConfigured) return "unconfigured";
  try {
    const secure = SMTP_SECURE === "true";
    const smtp = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || (secure ? 465 : 587)),
      secure,
      requireTLS: !secure,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 6000,
      greetingTimeout: 6000,
      socketTimeout: 10000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    const result = await smtp.sendMail({
      from: SMTP_FROM,
      to: MAIL_TO,
      replyTo: row.email,
      subject: "[Art FM] Project inquiry / 프로젝트 문의",
      text: [
        `회사명 / Company · ${row.company}`,
        `이름 / Name · ${row.name}`,
        `이메일 / Email · ${row.email}`,
        ...(row.phone ? [`전화번호 / Phone · ${row.phone}`] : []),
        "",
        "프로젝트 개요 / Project overview",
        row.overview,
        "",
        `문의 번호 / Inquiry ID · ${row.id}`,
      ].join("\n"),
    });
    return result.rejected.length ? "failed" : "sent";
  } catch {
    return "failed";
  }
}
