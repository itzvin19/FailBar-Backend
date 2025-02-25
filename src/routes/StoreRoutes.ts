import { Router } from "express";
import { DrinkController } from "../controllers/DrinkController";
import { handleInputErrors } from "../middleware/validator";
import { SortBy } from "../types";
const expressValidator = require('express-validator');
const { param, query } = expressValidator;
export const storeRouter = Router()

storeRouter.get('/',
    query("p").isInt().withMessage("Numero de página inválido"),
    query("t").isInt().withMessage("Valor inválido"),
    query("q").isLength({ max: 100 }).withMessage("Query inválido"),
    query("c").isInt().optional().withMessage("Categoría inválida"),
    query("ty").isInt().optional().withMessage("Tipo inválido"),
    query("sb").isIn(Object.values(SortBy)).optional().withMessage("Criterio inválido"),
    query("o").isIn(["asc", "desc"]).optional().withMessage("Orden inválida"),
    handleInputErrors,
    DrinkController.getAllDrinks
)

storeRouter.get('/offers',
    DrinkController.getOfferDrinks
)
storeRouter.get('/types',
    DrinkController.getTypes
)
storeRouter.get('/count',
    DrinkController.getProductsCount
)
storeRouter.get('/categories',
    DrinkController.getCategories
)

storeRouter.get('/:drinkId',
    param('drinkId').isInt().withMessage('Id no válido'),
    handleInputErrors,
    DrinkController.getDrink
)
