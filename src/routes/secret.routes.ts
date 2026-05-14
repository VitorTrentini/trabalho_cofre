import { Router } from "express";

import {
    createSecret,
    getSecret,
} from "../controllers/secret.controllers";

import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/secrets", authMiddleware, createSecret);

router.get(
    "/secrets/:id",
    authMiddleware,
    getSecret
);

export default router;