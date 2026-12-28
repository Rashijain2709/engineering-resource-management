import { Response } from 'express';
import { Project } from '../models/Project';
import { AuthRequest } from '../middleware/auth';
import { pick } from '../utils/pick';

const FIELDS = ['name', 'description', 'requiredSkills', 'status', 'teamSize', 'startDate', 'endDate'];

export const getAllProjects = async (_req: AuthRequest, res: Response) => {
  res.json(await Project.find());
};

export const getProjectById = async (req: AuthRequest, res: Response) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
};

export const createProject = async (req: AuthRequest, res: Response) => {
  const project = await Project.create({ ...pick(req.body, FIELDS), managerId: req.user!.id });
  res.status(201).json(project);
};

export const updateProject = async (req: AuthRequest, res: Response) => {
  const project = await Project.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
    new: true,
    runValidators: true,
  });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
};
