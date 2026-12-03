import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

export function adminAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.adminId = payload.id;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export async function attachAdmin(req, res, next) {
  if (!req.adminId) return next();
  req.admin = await Admin.findById(req.adminId);
  next();
}
