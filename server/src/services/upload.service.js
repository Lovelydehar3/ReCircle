const env = require('../config/env');
const AppError = require('../utils/AppError');

async function uploadImage(dataUrl) {
  if (!env.imgbbApiKey) {
    throw new AppError(503, 'Image uploads are not configured', { code: 'UPLOADS_NOT_CONFIGURED' });
  }

  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const params = new URLSearchParams({
    key: env.imgbbApiKey,
    expiration: String(env.imgbbExpirationSeconds),
  });
  const form = new URLSearchParams({ image: base64 });

  let response;
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?${params.toString()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new AppError(502, 'Image host could not be reached', { code: 'IMAGE_UPLOAD_FAILED' });
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new AppError(502, 'Image host returned an invalid response', { code: 'IMAGE_UPLOAD_FAILED' });
  }

  const url = result?.data?.url;
  if (!response.ok || result?.success !== true || typeof url !== 'string' || !url.startsWith('https://')) {
    throw new AppError(502, 'Image upload failed', { code: 'IMAGE_UPLOAD_FAILED' });
  }

  return { url };
}

module.exports = { uploadImage };
