import { User } from '../models/User';
import { Project } from '../models/Project';
import { Assignment } from '../models/Assignment';

const inMonths = (n: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d;
};

/** Fills an empty database with sample data. All people here are made up. */
export async function insertSampleData() {
  const manager = await User.create({
    email: 'manager@demo.example', name: 'Meera Kapoor', role: 'manager', department: 'Engineering', isDemo: true,
  });

  const [kabir, sana, dev, tara] = await User.create([
    { email: 'engineer@demo.example', name: 'Kabir Rao', role: 'engineer', skills: ['React', 'TypeScript', 'Tailwind CSS'], seniority: 'mid', maxCapacity: 100, department: 'Frontend', isDemo: true },
    { email: 'sana@demo.example', name: 'Sana Iyer', role: 'engineer', skills: ['Node.js', 'MongoDB', 'Express'], seniority: 'senior', maxCapacity: 100, department: 'Backend' },
    { email: 'dev@demo.example', name: 'Dev Malhotra', role: 'engineer', skills: ['Python', 'SQL'], seniority: 'junior', maxCapacity: 50, department: 'Data' },
    { email: 'tara@demo.example', name: 'Tara Menon', role: 'engineer', skills: ['React', 'Node.js', 'Testing'], seniority: 'senior', maxCapacity: 100, department: 'Full stack' },
  ]);

  const [portal, payments, reports] = await Project.create([
    { name: 'Customer Portal', description: 'Self-service portal where customers track orders and raise requests.', requiredSkills: ['React', 'TypeScript', 'Node.js'], teamSize: 3, status: 'active', startDate: inMonths(-1), endDate: inMonths(10), managerId: manager._id },
    { name: 'Payments API', description: 'New service for refunds and scheduled payments.', requiredSkills: ['Node.js', 'MongoDB'], teamSize: 2, status: 'active', startDate: inMonths(-2), endDate: inMonths(8), managerId: manager._id },
    { name: 'Sales Reports', description: 'Weekly sales reports built from warehouse data.', requiredSkills: ['Python', 'SQL'], teamSize: 2, status: 'planning', startDate: inMonths(1), endDate: inMonths(12), managerId: manager._id },
  ]);

  await Assignment.create([
    { engineerId: kabir._id, projectId: portal._id, allocationPercentage: 70, role: 'Frontend Developer', startDate: inMonths(-1), endDate: inMonths(10) },
    { engineerId: kabir._id, projectId: reports._id, allocationPercentage: 20, role: 'Dashboard Developer', startDate: inMonths(1), endDate: inMonths(12) },
    { engineerId: sana._id, projectId: payments._id, allocationPercentage: 100, role: 'Tech Lead', startDate: inMonths(-2), endDate: inMonths(8) },
    { engineerId: dev._id, projectId: reports._id, allocationPercentage: 50, role: 'Data Developer', startDate: inMonths(1), endDate: inMonths(12) },
    { engineerId: tara._id, projectId: portal._id, allocationPercentage: 40, role: 'Reviewer', startDate: inMonths(-1), endDate: inMonths(10) },
  ]);
}
