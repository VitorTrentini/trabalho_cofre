import { Response } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

export async function createSecret(req: AuthRequest, res: Response) {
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
            error: "Dados inválidos.",
        });
    }
}

export async function getSecret(req: AuthRequest, res: Response) {
    try {
        // corrigido: valida se o ID é numérico antes de consultar o banco
        const id = Number(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: "ID inválido." });
        }

        // corrigido: filtra por id E userId simultaneamente — previne IDOR
        // antes buscava só por id e verificava o dono depois (dois passos)
        const secret = await prisma.secret.findUnique({
            where: {
                id,
                userId: req.user!.id,
            },
        });

        if (!secret) {
            return res.status(404).json({
                error: "Segredo não encontrado.",
            });
        }

        return res.json(secret);
    } catch {
        // corrigido: try/catch adicionado — erros internos não expõem stack trace
        return res.status(500).json({
            error: "Erro interno.",
        });
    }
}
