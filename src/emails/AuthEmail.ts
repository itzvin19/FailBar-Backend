import { transporter } from "../config/mail"

interface IEmail {
    email: string,
    token: string,
    name?: string
}

export class AuthEmail {

    static sendConfirmationEmail = async (user: IEmail) => {
        await transporter.sendMail({
            from: 'FailBar <admin@failbar.com>',
            to: user.email,
            subject: 'FailBar - Confirma tu cuenta',
            text: 'Failbar - Confirma tu cuenta',
            html: `<p>Hola ${user.name}, has creado tu cuenta en FailBar, ya casi está lista, solo debes confirmar tu cuenta</p>
                    <p>Visita el siguiente enlace: </p>
                    <a href=${process.env.FRONTEND_URL}/auth/confirm-account?m=${encodeURIComponent(user.email)}>Confirmar cuenta</a>
                    <p>E ingresa el código: <b>${user.token}</b> </p>
                    <p>Este token expira en 10 minutos</p>
                    `
        })
    }

    static sendResetPasswordEmail = async (user: IEmail) => {
        await transporter.sendMail({
            from: 'UpTask <admin@uptask.com>',
            to: user.email,
            subject: 'UpTask - Reestablece tu contraseña',
            text: 'UpTask - Reestablece tu contraseña',
            html: `<p>Hola, has solicitado reestablecer tu contraseña</p>
                    <p>Visita el siguiente enlace: </p>
                    <a href=${process.env.FRONTEND_URL}/auth/new-password>Confirmar cuenta</a>
                    <p>E ingresa el código: <b>${user.token}</b> </p>
                    <p>Este token expira en 10 minutos</p>
                    `
        })
    }

}