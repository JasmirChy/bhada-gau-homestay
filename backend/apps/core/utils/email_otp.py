import json
import logging
import os
import urllib.error
import urllib.request

from django.core.mail import send_mail

logger = logging.getLogger(__name__)


def send_otp_email(to_email: str, username: str, otp_code: str) -> None:
    if not to_email:
        raise ValueError(f"Missing email for user={username}")

    subject = "Bhada Gau Homestay Admin - Password Reset OTP"
    text_body = (
        f"Namaste {username},\n\n"
        f"Your 6-digit OTP for the Committee Admin Console is: {otp_code}\n"
        f"It expires in 10 minutes. If you did not request this, ignore this email."
    )

    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    from_email = os.getenv("DEFAULT_FROM_EMAIL", "onboarding@resend.dev").strip()

    if resend_key:
        payload = json.dumps({
            "from": from_email,
            "to": [to_email.strip()],
            "subject": subject,
            "text": text_body,
        }).encode("utf-8")

        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=payload,
            headers={
                "Authorization": f"Bearer {resend_key}",
                "Content-Type": "application/json",
                "Accept": "application/json",
                "User-Agent": "BhadaGauHomestay/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                status = resp.getcode()
                if status not in (200, 201):
                    body = resp.read().decode("utf-8", errors="ignore")
                    raise RuntimeError(f"Resend API failed with status {status}: {body}")
            return
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="ignore")
            logger.error(
                "[Resend HTTPError %s] to=%s from=%s body=%s",
                exc.code,
                to_email,
                from_email,
                err_body,
            )
            raise RuntimeError(f"Resend HTTP {exc.code}: {err_body}") from exc
        except Exception as exc:
            logger.exception("[Resend error] to=%s from=%s", to_email, from_email)
            raise

    send_mail(subject, text_body, from_email, [to_email.strip()], fail_silently=False)
