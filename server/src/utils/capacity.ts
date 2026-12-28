import { Assignment } from '../models/Assignment';

/** Allocation per engineer, counting only assignments that are running today. */
export const getAllocations = async (engineerIds: unknown[]) => {
  const now = new Date();
  const active = await Assignment.find({
    engineerId: { $in: engineerIds },
    startDate: { $lte: now },
    endDate: { $gte: now },
  });

  const totals = new Map<string, number>();
  for (const a of active) {
    const id = String(a.engineerId);
    totals.set(id, (totals.get(id) ?? 0) + (a.allocationPercentage ?? 0));
  }
  return totals;
};
