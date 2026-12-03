import express from 'express';
import { adminAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { uploadImage, cloudinaryConfigured } from '../utils/cloudinary.js';

const router = express.Router();

// Accepts { image: "data:image/...base64,..." } or a remote URL.
// If Cloudinary is configured, uploads there; otherwise returns the provided image as-is (data URL or URL).
router.post('/', adminAuth, asyncHandler(async (req, res) => {
  const { image } = req.body;
  if (!image) return res.status(400).json({ message: 'No image provided' });
  if (cloudinaryConfigured) {
    const url = await uploadImage(image, 'coconut-grove');
    return res.json({ url, provider: 'cloudinary' });
  }
  // No Cloudinary: store as provided URL/data URL (works for demo; for production configure Cloudinary)
  res.json({ url: image, provider: 'direct', note: 'Cloudinary not configured; using provided image value.' });
}));

export default router;
