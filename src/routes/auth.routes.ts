import { Router } from "express";
import rateLimit from "express-rate-limit";

import { register, login } from "../controllers/auth.controller";

const router = Router();

// corrigido: rate limiting no login — máximo 10 tentativas por minuto por IP
const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: { error: "Muitas tentativas. Tente novamente em 1 minuto." },
});

router.post("/register", register);
router.post("/login", loginLimiter, login);

export default router;
