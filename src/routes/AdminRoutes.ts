import { Router } from "express";
import { DrinkController } from "../controllers/DrinkController";
import { handleInputErrors } from "../middleware/validator";
import { OrdersController } from "../controllers/OrdersController";
import { authenticate, onlyAdmins } from "../middleware/auth";
const expressValidator = require('express-validator');
const { body, param } = expressValidator;
export const adminRouter = Router()

adminRouter.use(authenticate)
adminRouter.use(onlyAdmins)

adminRouter.get('/pendingOrders',
    handleInputErrors,
    OrdersController.getPendingOrders
)
adminRouter.get('/historicalOrders',
    handleInputErrors,
    OrdersController.getHistoricalOrders
)

adminRouter.post('/createDrink',
    body("name").notEmpty().withMessage("Debe ingresar un nombre válido"),
    body("price").isFloat().withMessage("Precio no válido"),
    body("typeId").isInt().withMessage("Tipo de bebida no válido"),
    body("imageUrl").notEmpty().withMessage("Debes ingresar una imagen"),
    body("categoryId").isInt().withMessage("Categoria de bebida no válida"),
    handleInputErrors,
    DrinkController.createDrink
)

adminRouter.put('/updateDrink/:drinkId',
    param("drinkId").isInt().withMessage("Debes ingresar un id válido"),
    body("name").notEmpty().withMessage("Debe ingresar un nombre válido"),
    body("price").isFloat().withMessage("Precio no válido"),
    body("typeId").isInt().withMessage("Tipo de bebida no válido"),
    body("imageUrl").notEmpty().withMessage("Debes ingresar una imagen"),
    body("categoryId").isInt().withMessage("Categoria de bebida no válida"),
    body("active").isBoolean().withMessage("Valor no válido para visibilidad"),
    body("offer_price").isFloat().withMessage("Precio de oferta no válido"),
    handleInputErrors,
    DrinkController.updateDrink
)
