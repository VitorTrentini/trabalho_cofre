import { Response } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

export async function createSecret(
    req: AuthRequest,
    res: Response
) {
    try {
        const body = z
            .object({
                title: z.string().min(1),
                content: z.string().min(1),
            })
            .parse(req.body);

        const secret = await prisma.secret.create({
            data: {
                title: body.title,
                content: body.content,
                userId: req.user!.id,
            },
        });

        return res.status(201).json(secret);
    } catch {
        return res.status(400).json({
            error: "Dados inválidos",
        });
    }
}

export async function getSecret(
    req: AuthRequest,
    res: Response
) {
    const id = Number(req.params.id);

    const secret = await prisma.secret.findUnique({
        where: {
            id,
        },
    });

    if (!secret) {
        return res.status(404).json({
            error: "Segredo não encontrado",
        });
    }

    if (secret.userId !== req.user!.id) {
        return res.status(403).json({
            error: "Acesso negado",
        });
    }

    return res.json(secret);
}