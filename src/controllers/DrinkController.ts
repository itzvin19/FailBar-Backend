import { Request, Response } from "express"
import { prisma } from "../lib/prisma"
import { SortBy } from "../types";

export class DrinkController {

    static getAllDrinks = async (req: Request, res: Response) => {
        try {
            let { p, t, q, c, ty, sb, o } = req.query;

            if (!o) {
                o = "desc"
            }
            const sortByMap: Record<SortBy, any> = {
                popularity: { popularity: o },
                price: [{ price: o }, { offer_price: o }],
                name: { name: o },
                discount: { discount: o }
            };
            if (!sb) {
                sb = "discount"
            }
            const whereFilters: any = { active: true };
            const orderBy = sortByMap[sb.toString()]

            if (q) {
                whereFilters.name = { contains: q.toString(), mode: 'insensitive' };
            }

            if (c) {
                whereFilters.categoryId = +c;
            }

            if (ty) {
                whereFilters.typeId = +ty;
            }

            const drinks = await prisma.drink.findMany({
                where: whereFilters,
                take: +t,
                skip: (+p * +t) - +t,
                orderBy,
                include: {
                    type: true
                }
            });

            res.json(drinks);
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static getOfferDrinks = async (req: Request, res: Response) => {

        try {
            const drinks = await prisma.drink.findMany({
                where: {
                    offer_price: {
                        gt: 0
                    },
                    active: true
                },
                include: {
                    type: true
                },
                skip: 1,
                take: 10
            })
            res.json(drinks)

        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static getDrink = async (req: Request, res: Response) => {
        try {
            const { drinkId } = req.params
            const drink = await prisma.drink.findUnique({
                where: {
                    id: +drinkId
                },
                include: {
                    type: true
                }
            })
            res.json(drink)

        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static createDrink = async (req: Request, res: Response) => {
        try {
            const data = req.body
            await prisma.drink.create({
                data: { ...data, discount: Math.round(((data.price - data.offerPrice) / data.price) * 100) }
            })
            res.send("Bebida creada correctamente")
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static updateDrink = async (req: Request, res: Response) => {
        try {
            const { drinkId } = req.params
            const data = req.body
            await prisma.drink.update({
                where: {
                    id: +drinkId
                },
                data: {
                    name: data.name,
                    price: data.price,
                    offer_price: data.offer_price,
                    discount: Math.round(((data.price - data.offerPrice) / data.price) * 100),
                    active: data.active,
                    imageUrl: data.imageUrl,
                    categoryId: data.categoryId,
                    typeId: data.typeId,
                },
            })
            res.send("Bebida actualizada correctamente")
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static deleteDrink = async (req: Request, res: Response) => {
        try {
            const { drinkId } = req.params
            await prisma.drink.delete({
                where: {
                    id: +drinkId
                }
            })
            res.send("Bebida Eliminada correctamente")
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static getCategories = async (req: Request, res: Response) => {
        try {
            const categories = await prisma.category.findMany({})
            res.json(categories)
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static getTypes = async (req: Request, res: Response) => {
        try {
            const types = await prisma.type.findMany({})
            res.json(types)
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }

    static getProductsCount = async (req: Request, res: Response) => {
        try {
            const count = await prisma.drink.count()
            res.json(count)
        } catch (error) {
            console.log(error)
            res.status(500).send("Ocurrió un error")
        }
    }
}