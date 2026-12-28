import { Response } from 'express';
import { Assignment } from '../models/Assignment';
import { AuthRequest } from '../middleware/auth';
import { pick } from '../utils/pick';

const FIELDS = ['engineerId', 'projectId', 'allocationPercentage', 'startDate', 'endDate', 'role'];

/** Managers see every assignment; engineers see only their own. */
export const getAssignments = async (req: AuthRequest, res: Response) => {
  const filter = req.user!.role === 'manager' ? {} : { engineerId: req.user!.id };
  const assignments = await Assignment.find(filter)
    .populate('engineerId', 'name')
    .populate('projectId', 'name');
  res.json(assignments);
};

export const createAssignment = async (req: AuthRequest, res: Response) => {
  const assignment = await Assignment.create(pick(req.body, FIELDS));
  res.status(201).json(assignment);
};

export const updateAssignment = async (req: AuthRequest, res: Response) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  assignment.set(pick(req.body, FIELDS));
  await assignment.save();
  res.json(assignment);
};

export const deleteAssignment = async (req: AuthRequest, res: Response) => {
  await Assignment.findByIdAndDelete(req.params.id);
  res.status(204).send();
};
