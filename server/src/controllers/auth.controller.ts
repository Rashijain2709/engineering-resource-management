import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { AuthRequest, signToken } from '../middleware/auth';
import { pick } from '../utils/pick';

const session = (user: any) => {
  const { password, ...safeUser } = user.toObject();
  return {
    token: signToken({ id: String(user._id), role: user.role, isDemo: user.isDemo }),
    user: safeUser,
  };
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  // Plain strings only: an object here could be read as a MongoDB operator.
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user?.password || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json(session(user));
};

export const demoLogin = async (req: Request, res: Response) => {
  const role = req.body?.role === 'manager' ? 'manager' : 'engineer';
  const user = await User.findOne({ role, isDemo: true });
  if (!user) return res.status(404).json({ message: 'The demo is not set up' });
  res.json(session(user));
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  const user = await User.findByIdAndUpdate(
    req.user!.id,
    pick(req.body, ['name', 'department', 'skills']),
    { new: true, runValidators: true }
  );
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};
