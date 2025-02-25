import { Router } from "express";
import { handleInputErrors } from "../middleware/validator";
import { AuthController } from "../controllers/AuthController";
import { authenticate } from "../middleware/auth";

const expressValidator = require('express-validator');
const { body, param } = expressValidator;
export const authRouter = Router()

authRouter.post('/createAccount',
    body('password').isLength({ min: 8 }).withMessage('El password es muy corto, mínimo 8 caractéres'),
    body('password_confirmation').custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Los Password no son iguales')
        }
        return true
    }),
    body("email").isEmail().withMessage("Debe ingresar un correo válido"),
    body("phone")
        .notEmpty().withMessage("El número de teléfono es obligatorio")
        .matches(/^9\d{8}$/).withMessage("Debe comenzar con 9 y tener exactamente 9 dígitos"),
    body('address')
        .isLength({ max: 200 })
        .withMessage('La dirección no puede estar vacia o con más de 200 caracteres'),
    body("name").isLength({ max: 100 }).withMessage("El nombre no puede estar vacío o com más de 100 caractéres"),
    body("lastName").isLength({ max: 100 }).withMessage("El apellido no puede estar vacío o com más de 100 caractéres"),
    handleInputErrors,
    AuthController.createAccount
)

authRouter.post('/confirmAccount',
    body('token')
        .notEmpty().withMessage('Token no enviado')
        .matches(/^\d{6}$/).withMessage("Token inválido"),
    handleInputErrors,
    AuthController.confirmAccount
)

authRouter.post('/login',
    body('email').isEmail().withMessage('Email no válido'),
    body('password').notEmpty().withMessage('Debe de ingresar un password'),
    handleInputErrors,
    AuthController.Login
)

authRouter.post('/request-code',
    body('email').isEmail().withMessage('Email no válido'),
    handleInputErrors,
    AuthController.requestNewCode
)

authRouter.post('/forgot-password',
    body('email').isEmail().withMessage('Email no válido'),
    handleInputErrors,
    AuthController.forgotPassword
)

authRouter.post('/validate-token',
    body('token').notEmpty().withMessage('Token inválido'),
    handleInputErrors,
    AuthController.validateToken
)

authRouter.get('/user', authenticate, AuthController.user)

authRouter.post('/update-password/:token',
    body('password').isLength({ min: 8 }).withMessage('El password es muy corto, mínimo 8 caractéres'),
    body('password_confirmation').custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Los Password no son iguales')
        }
        return true
    }),
    param('token').notEmpty().withMessage('Token no válido'),
    handleInputErrors,
    AuthController.updatePasswordWithToken
)

authRouter.put('/profile',
    authenticate,
    body('email').isEmail().withMessage('Email no válido'),
    body("phone").notEmpty().withMessage("Debe ingresar un correo válido"),
    body('address')
        .isLength({ max: 300 })
        .withMessage('La dirección no puede estar vacia o con más de 300 caracteres'),
    body("name").isLength({ max: 100 }).withMessage("El nombre no puede estar vacío o com más de 100 caractéres"),
    handleInputErrors,
    AuthController.updateUser
)

authRouter.post('/changePassword',
    authenticate,
    body('current_password').notEmpty().withMessage('Debe ingresar el password actual'),
    body('password').isLength({ min: 8 }).withMessage('El password es muy corto, mínimo 8 caractéres'),
    body('password_confirmation').custom((value, { req }) => {

        if (value !== req.body.password) {
            throw new Error('Los Password no son iguales')
        }
        return true
    }),
    handleInputErrors,
    AuthController.ChangeUserPassword
)