import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { prisma } from "../lib/prisma";

const registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
});

export async function register(req: Request, res: Response) {
    try {
        const body = registerSchema.parse(req.body);

        const userExists = await prisma.user.findUnique({
            where: {
                email: body.email,
            },
        });

        if (userExists) {
            return res.status(400).json({
                error: "Email já cadastrado.",
            });
        }

        const hashedPassword = await bcrypt.hash(body.password, 10);

        const user = await prisma.user.create({
            data: {
                name: body.name,
                email: body.email,
                password: hashedPassword,
            },
        });

        return res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
        });
    } catch (error) {
        return res.status(400).json({
            error: "Dados inválidos.",
        });
    }
}

export async function login(req: Request, res: Response) {
    try {
        const body = z
            .object({
                email: z.string().email(),
                password: z.string(),
            })
            .parse(req.body);

        const user = await prisma.user.findUnique({
            where: {
                email: body.email,
            },
        });

        // corrigido: mensagem genérica — não revela se o email existe no sistema
        if (!user) {
            return res.status(401).json({
                error: "Credenciais inválidas.",
            });
        }

        const passwordMatch = await bcrypt.compare(
            body.password,
            user.password
        );

        // corrigido: mesma mensagem para senha errada — evita enumeração de usuários
        if (!passwordMatch) {
            return res.status(401).json({
                error: "Credenciais inválidas.",
            });
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET as string,
            { expiresIn: "1d" }
        );

        return res.json({ token });
    } catch {
        return res.status(400).json({
            error: "Erro no login.",
        });
    }
}
