//interactionRoutes.js

import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { recordInteraction } from "../services/interactionService.js";

const router = express.Router();

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { emailId, eventType } = req.body;

    await recordInteraction({
      userId: req.user._id,
      emailId,
      eventType
    });

    res.json({
      success: true
    });
  } catch (error) {
    next(error);
  }
});

export default router;