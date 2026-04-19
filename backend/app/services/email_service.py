import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings


async def send_verification_email(to_email: str, verify_token: str) -> None:
    """Send an email verification link."""
    verify_url = f"{settings.FRONTEND_URL}/verify-email?token={verify_token}"

    html_body = f"""
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #111;">Verify your email</h2>
        <p>Thanks for signing up for ScribeAI! Please verify your email address.</p>
        <a href="{verify_url}"
           style="display: inline-block; background: #111; color: #fff; padding: 12px 24px;
                  border-radius: 6px; text-decoration: none; margin: 16px 0;">
            Verify Email
        </a>
        <p style="color: #666; font-size: 13px;">
            This link expires in 24 hours. If you didn't create this account, ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
        <p style="color: #999; font-size: 12px;">ScribeAI — AI-Powered Writing Tools</p>
    </div>
    """

    if not settings.SMTP_HOST or settings.SMTP_HOST == "placeholder":
        print(f"\n{'='*50}")
        print(f"EMAIL VERIFICATION (dev mode)")
        print(f"To: {to_email}")
        print(f"Verify URL: {verify_url}")
        print(f"{'='*50}\n")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Verify your ScribeAI email"
    msg["From"] = settings.SMTP_FROM
    msg["To"] = to_email
    msg.attach(MIMEText(f"Verify your email: {verify_url}", "plain"))
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
        if settings.SMTP_TLS:
            server.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.sendmail(settings.SMTP_FROM, to_email, msg.as_string())


async def send_reset_email(to_email: str, reset_token: str) -> None:
    """Send a password reset email. Falls back to console logging if SMTP is not configured."""
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={reset_token}"

    html_body = f"""
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #111;">Reset your password</h2>
        <p>You requested a password reset for your ScribeAI account.</p>
        <p>Click the button below to set a new password. This link expires in 15 minutes.</p>
        <a href="{reset_url}"
           style="display: inline-block; background: #111; color: #fff; padding: 12px 24px;
                  border-radius: 6px; text-decoration: none; margin: 16px 0;">
            Reset Password
        </a>
        <p style="color: #666; font-size: 13px;">
            If you didn't request this, you can safely ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
        <p style="color: #999; font-size: 12px;">ScribeAI — AI-Powered Writing Tools</p>
    </div>
    """

    if not settings.SMTP_HOST or settings.SMTP_HOST == "placeholder":
        # No SMTP configured — log to console for development
        print(f"\n{'='*50}")
        print(f"PASSWORD RESET EMAIL (dev mode)")
        print(f"To: {to_email}")
        print(f"Reset URL: {reset_url}")
        print(f"{'='*50}\n")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Reset your ScribeAI password"
    msg["From"] = settings.SMTP_FROM
    msg["To"] = to_email
    msg.attach(MIMEText(f"Reset your password: {reset_url}", "plain"))
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
        if settings.SMTP_TLS:
            server.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.sendmail(settings.SMTP_FROM, to_email, msg.as_string())
