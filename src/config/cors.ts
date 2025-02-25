import { CorsOptions } from "cors";

export const corsOptions: CorsOptions = {


    origin: function (origin, callback) {
        const whitelist = [process.env.FRONTEND_URL]
        if(process.argv[2]==='--api'){
            whitelist.push('http://localhost:4173')
        }

        if (whitelist.includes(origin)) {
            callback(null, true)
        } else {
            callback(new Error('CORS ERROR'))
        }
    }
}