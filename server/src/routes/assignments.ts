import express from "express";
import {
  createAssignment,
  deleteAssignment,
  getAssignments,
  updateAssignment,
} from "../controllers/assignment.controller";
import { authMiddleware, requireManager } from "../middleware/auth";
import { wrap } from "../middleware/errors";

const router = express.Router();
router.use(authMiddleware);

router.get("/", wrap(getAssignments));
router.post("/", requireManager, wrap(createAssignment));
router.put("/:id", requireManager, wrap(updateAssignment));
router.delete("/:id", requireManager, wrap(deleteAssignment));

export default router;
