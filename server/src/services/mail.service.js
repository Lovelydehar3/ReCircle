const env = require('../config/env');

const BREVO_EMAIL_URL = 'https://api.brevo.com/v3/smtp/email';

function buildMessage({ otp, purpose }) {
  if (purpose === 'reset') {
    return {
      subject: 'ReCircle password reset code',
      textContent: `Your ReCircle password reset code is ${otp}. It expires in 10 minutes. If you did not request a reset, you can ignore this email.`,
    };
  }
  return {
    subject: 'ReCircle verification code',
    textContent: `Your ReCircle verification code is ${otp}. It expires in 10 minutes. If you did not create an account, you can ignore this email.`,
  };
}

async function sendOtpEmail({ to, otp, purpose = 'signup' }) {
  if (!env.brevoApiKey) {
    if (env.nodeEnv === 'production') {
      throw new Error('BREVO_API_KEY is required in production');
    }
    console.info(`[mail:dev] OTP for ${to}: ${otp}`);
    return { delivered: false };
  }

  if (!env.mailFromEmail) {
    throw new Error('MAIL_FROM_EMAIL is required to send email');
  }

  const { subject, textContent } = buildMessage({ otp, purpose });
  const response = await fetch(BREVO_EMAIL_URL, {
    method: 'POST',
    headers: {
      'api-key': env.brevoApiKey,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: env.mailFromName, email: env.mailFromEmail },
      to: [{ email: to }],
      subject,
      textContent,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Brevo email request failed with status ${response.status}`);
  }

  return { delivered: true };
}

module.exports = { sendOtpEmail, BREVO_EMAIL_URL };
