import { Response, Request } from "express"
import { prisma } from "../lib/prisma"
import { generateToken } from "../utils/token"
import { AuthEmail } from "../emails/AuthEmail"
import { compareHash, hashPassword } from "../utils"
import { generateJWT } from "../utils/jwt"

export class AuthController {
    static createAccount = async (req: Request, res: Response) => {
        try {
            const { email, password, phone, address, lastName, name } = req.body
            const userExists = await prisma.user.findFirst({
                where: { email }
            })

            if (userExists) {
                const error = new Error('Ya existe un correo registrado')
                res.status(409).json({ error: error.message })
                return
            }

            const hashedPassword = await hashPassword(password)

            const newUser = await prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    phone,
                    address,
                    name,
                    lastName
                }
            })

            const token = await prisma.token.create({
                data: {
                    token: generateToken(),
                    userId: newUser.id,
                    createdAt: new Date()
                }
            })

            AuthEmail.sendConfirmationEmail({
                email: newUser.email,
                token: token.token,
                name
            })
            res.send("Se ha enviado un correo para confirmar tu cuenta")
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: "Ocurrió un error" })
        }
    }

    static confirmAccount = async (req: Request, res: Response) => {
        try {

            const { token } = req.body
            const tokenExists = await prisma.token.findFirst({ where: { token } })
            if (!tokenExists) {
                const error = new Error('Token no válido')
                res.status(401).json({ error: error.message })
                return
            }

            const user = await prisma.user.findFirst({ where: { id: tokenExists.userId } })
            Promise.allSettled([prisma.token.delete({ where: { token: tokenExists.token } }), prisma.user.update({ where: { id: user.id }, data: { confirmed: true } })])
            res.send("Cuenta confirmada correctamente")


        } catch (error) {
            console.log(error)
            res.status(500).json({ error: "Ocurrió un error" })
        }
    }

    static Login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body
            const userExists = await prisma.user.findFirst({ where: { email } })

            if (!userExists) {
                const error = new Error('Email o contraseña incorrectos')
                res.status(400).json({ error: error.message })
                return
            }

            if (!userExists.confirmed) {
                const recentToken = await prisma.token.findFirst({ where: { userId: userExists.id }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } })
                const now = new Date();

                const diffInSeconds = (now.getTime() - recentToken.createdAt.getTime()) / 1000;

                if (diffInSeconds < 60) {
                    const error = new Error('Debe confirmar su cuenta, por favor revise el correo enviado')
                    res.status(400).json({ error: error.message })
                    return
                } else {
                    const error = new Error('Debe confirmar su cuenta. Se ha enviado un correo con la confirmación')
                    res.status(400).json({ error: error.message })
                    const generatedToken = generateToken()
                    await prisma.token.create({
                        data: {
                            token: generatedToken,
                            userId: userExists.id,
                            createdAt: new Date()
                        }
                    })

                    AuthEmail.sendConfirmationEmail({ email: userExists.email, token: generatedToken })
                    return
                }

            }

            const result = await compareHash(password, userExists.password)
            if (!result) {
                const error = new Error('Email o contraseña incorrectos')
                res.status(400).json({ error: error.message })
                return
            }

            const jwt = generateJWT({ id: userExists.id.toString() })
            res.send(jwt)


        } catch (error) {
            console.log(error)
            res.status(500).json({ error: "Ocurrió un error" })
        }
    }


    static requestNewCode = async (req: Request, res: Response) => {
        try {
            const { email } = req.body
            const user = await prisma.user.findFirst({ where: { email } })

            if (!user) {
                const error = new Error('Correo no registrado')
                res.status(409).json({ error: error.message })
                return
            }

            if (user.confirmed) {
                const error = new Error('La cuenta ya se encuentra confirmada')
                res.status(409).json({ error: error.message })
                return
            }

            const recentToken = await prisma.token.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } })
            const now = new Date();

            const diffInSeconds = (now.getTime() - recentToken.createdAt.getTime()) / 1000;

            if (diffInSeconds < 60) {
                const error = new Error('Debe esperar un minuto para de solicitar otro token')
                res.status(409).json({ error: error.message })
                return
            } else {
                const token = await prisma.token.create({
                    data: {
                        token: generateToken(),
                        userId: user.id,
                        createdAt: new Date()
                    }
                })

                AuthEmail.sendConfirmationEmail({
                    email: user.email,
                    token: token.token
                })

                res.send('Se ha enviado un correo con un código de confirmación')
            }



        } catch (error) {
            console.log(error)
            res.status(500).json({ error: "Ocurrió un error" })
        }
    }

    static forgotPassword = async (req: Request, res: Response) => {
        try {
            const { email } = req.body
            const user = await prisma.user.findFirst({ where: { email } })

            if (!user) {
                const error = new Error('Correo no registrado')
                res.status(409).json({ error: error.message })
                return
            }

            const token = await prisma.token.create({
                data: {
                    token: generateToken(),
                    userId: user.id,
                    createdAt: new Date()
                }
            })

            AuthEmail.sendResetPasswordEmail({
                email: user.email,
                token: token.token
            })

            res.send('Se ha enviado un correo con las instrucciones')
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: "Ocurrió un error" })
        }
    }

    static validateToken = async (req: Request, res: Response) => {
        try {

            const { token } = req.body
            const tokenExists = await prisma.token.findFirst({ where: { token } })
            if (!tokenExists) {
                const error = new Error('Token no válido')
                res.status(401).json({ error: error.message })
                return
            }

            res.send("Token válido, rellene el formulario para reestablecer su contraseña")


        } catch (error) {
            console.log(error)
            res.status(500).json({ error: "Ocurrió un error" })
        }
    }

    static updatePasswordWithToken = async (req: Request, res: Response) => {
        try {

            const { password } = req.body
            const { token } = req.params

            const tokenExists = await prisma.token.findFirst({ where: { token } })

            if (!tokenExists) {
                const error = new Error('Token no válido')
                res.status(401).json({ error: error.message })
                return
            }

            const user = await prisma.user.findFirst({ where: { id: tokenExists.userId } })
            if (!user) {
                const error = new Error('Usuario no válido')
                res.status(401).json({ error: error.message })
                return
            }

            const hashedPassword = await hashPassword(password)

            Promise.allSettled([prisma.token.delete({ where: { token: tokenExists.token } }), prisma.user.update({ where: { id: user.id }, data: { password: hashedPassword } })])

            res.send("Token válido, rellene el formulario para reestablecer su contraseña")


        } catch (error) {
            console.log(error)
            res.status(500).json({ error: 'Hubo un error al confirmar la cuenta' })
        }
    }

    static updateUser = async (req: Request, res: Response) => {

        const { email, phone, address, name } = req.body
        const userExist = await prisma.user.findFirst({ where: { email } })

        if (userExist && req.user.id.toString() !== userExist.id.toString()) {
            res.status(409).json({ error: "Correo ya registrado" })
        }

        try {
            await prisma.user.update({ where: { id: userExist.id }, data: { email, phone, address, name } })
            res.send("Usuario actualizado correctamente")
        } catch (error) {
            res.status(500).send("Hubo un error")
        }

    }

    static ChangeUserPassword = async (req: Request, res: Response) => {

        const { password, current_password } = req.body
        const user = await prisma.user.findFirst({ where: { id: req.user.id } })
        const passwordIsValid = await compareHash(current_password, user.password)

        if (!passwordIsValid) {
            res.status(409).json({ error: "El password actual no es correcto" })
            return
        }
        try {
            const newHash = await hashPassword(password)
            await prisma.user.update({
                where: {
                    id: user.id
                },
                data: {
                    password: newHash
                }
            })
            res.send("Contraseña cambiada correctamente")
        } catch (error) {
            console.log(error)
            res.status(500).send("Hubo un error")
        }
    }

    static user = async (req: Request, res: Response) => {
        const user = req.user
        res.json(user)
        return
    }

}