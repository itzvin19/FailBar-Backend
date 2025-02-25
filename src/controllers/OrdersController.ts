import { Request, Response } from "express"
import { prisma } from "../lib/prisma"

export class OrdersController {
    static updateStatus = async (orderId: number, statusCode: number) => {
        try {
            await prisma.order.update({
                where: {
                    id: +orderId
                },
                data: {
                    statusId: statusCode
                }
            })
        } catch (error) {
            console.log(error)
        }
    }
    static confirmOrder = async (req: Request, res: Response) => {
        try {
            const { orderId } = req.params
            await this.updateStatus(+orderId, 2)
            res.send("Orden Confirmada correctamente")
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static completeOrder = async (req: Request, res: Response) => {
        try {
            const { orderId } = req.params
            await this.updateStatus(+orderId, 3)
            res.send("Orden marcada como completada")
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static cancelOrder = async (req: Request, res: Response) => {
        try {
            const { orderId } = req.params
            await this.updateStatus(+orderId, 4)
            res.send("Orden cancelada")
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static getPendingOrders = async (req: Request, res: Response) => {
        try {
            const orders=await prisma.order.findMany({
                where: {
                    NOT: [
                        { statusId: 3 },
                        { statusId: 4 }
                    ]
                }
            })
            res.json(orders)
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static getHistoricalOrders = async (req: Request, res: Response) => {
        try {
            const orders=await prisma.order.findMany({
                where: {
                    NOT: [
                        { statusId: 1},
                        { statusId: 2}
                    ]
                }
            })
            res.json(orders)
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }
}