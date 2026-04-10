#!/usr/bin/env python3
import argparse
import os
import smtplib
from email.message import EmailMessage


def parse_args():
    parser = argparse.ArgumentParser(description="Send CI notification email")
    parser.add_argument("--status", required=True, help="Build status")
    parser.add_argument("--build-url", default="", help="Build URL")
    parser.add_argument("--job-name", default="oracclum-ci", help="Job name")
    return parser.parse_args()


def send_email(subject: str, body: str):
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    email_from = os.getenv("EMAIL_FROM", smtp_user or "")
    email_to = os.getenv("EMAIL_TO")

    if not all([smtp_host, smtp_user, smtp_pass, email_to, email_from]):
        print("[notify] SMTP/Email env vars are missing; skipping email send.")
        return

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = email_from
    msg["To"] = email_to
    msg.set_content(body)

    with smtplib.SMTP(smtp_host, smtp_port, timeout=30) as server:
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
    print("[notify] email sent successfully.")


def main():
    args = parse_args()
    subject = f"[CI] {args.job_name} - {args.status}"
    body = (
        f"Pipeline status: {args.status}\n"
        f"Job: {args.job_name}\n"
        f"Build URL: {args.build_url or 'not provided'}\n"
    )
    send_email(subject, body)


if __name__ == "__main__":
    main()
