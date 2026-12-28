import { Response } from 'express';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { getAllocations } from '../utils/capacity';

export const getAllEngineers = async (_req: AuthRequest, res: Response) => {
  const engineers = await User.find({ role: 'engineer' });
  const allocations = await getAllocations(engineers.map((e) => e._id));
  res.json(
    engineers.map((e) => ({
      ...e.toObject(),
      currentCapacity: allocations.get(String(e._id)) ?? 0,
    }))
  );
};

export const getEngineerCapacity = async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== 'manager' && req.user!.id !== req.params.id) {
    return res.status(403).json({ message: 'You can only see your own capacity' });
  }
  const engineer = await User.findOne({ _id: req.params.id, role: 'engineer' });
  if (!engineer) return res.status(404).json({ message: 'Engineer not found' });

  const allocated = (await getAllocations([engineer._id])).get(String(engineer._id)) ?? 0;
  res.json({ allocated, available: (engineer.maxCapacity ?? 0) - allocated });
};
