import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken"
import { prisma } from "../lib/prisma";
import { RequestUser } from "../types";

declare global {
    namespace Express {
        interface Request {
            user?: RequestUser
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const bearer = req.headers.authorization
    if (!bearer) {
        const error = new Error('Token no válido')
        res.status(401).json({ error: error.message })
        return
    }

    const token = bearer.split(' ')[1]
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET_PASS)

        if (typeof decoded === 'object' && decoded.id) {
            const user = await prisma.user.findFirst({
                where: { id: +decoded.id },
                select: {
                    id: true,
                    name: true,
                    lastName:true,
                    email: true,
                    phone: true,
                    address: true,
                    isAdmin: true
                }
            })
            if (user) {
                req.user = user
                next()
            } else {
                res.status(500).json({ error: "Token no válido" })
            }
        }
    } catch (error) {
        res.status(500).json({ error: "Token no válido" })
    }

}

export const onlyAdmins = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user.isAdmin) {
            res.status(401).json({ error: "Not Authorized" })
            return
        }
        next()
    } catch (error) {
        res.status(500).send("Something fail")
    }
}