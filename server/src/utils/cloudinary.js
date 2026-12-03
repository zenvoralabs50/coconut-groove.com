import { v2 as cloudinary } from 'cloudinary';

const configured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
if (configured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

export async function uploadImage(filePathOrDataUrl, folder = 'coconut-grove') {
  if (!configured) return null; // caller should fall back to provided URL/base64 handling
  const res = await cloudinary.uploader.upload(filePathOrDataUrl, { folder });
  return res.secure_url;
}

export { configured as cloudinaryConfigured };
