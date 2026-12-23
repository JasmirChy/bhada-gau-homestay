import json
import os
import urllib.error
import urllib.request

from django.core.mail import send_mail


def send_otp_email(to_email: str, username: str, otp_code: str) -> None:
    subject = "Bhada Gau Homestay Admin - Password Reset OTP"
    text_body = (
        f"Namaste {username},\n\n"
        f"Your 6-digit OTP for the Committee Admin Console is: {otp_code}\n"
        f"It expires in 10 minutes. If you did not request this, ignore this email."
    )

    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    from_email = os.getenv("DEFAULT_FROM_EMAIL", "onboarding@resend.dev").strip()

    if resend_key:
        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=json.dumps({
                "from": from_email,
                "to": [to_email],
                "subject": subject,
                "text": text_body,
            }).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {resend_key}",
                "Content-Type": "application/json",
                "User-Agent": "BhadaGauHomestay/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                if resp.status not in (200, 201):
                    raise RuntimeError(f"Resend API failed with status {resp.status}")
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="ignore")
            print(f"[Resend HTTPError {exc.code}] to={to_email} from={from_email}: {err_body}")
            raise
        return

    send_mail(subject, text_body, from_email, [to_email], fail_silently=False)
