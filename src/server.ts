import dotenv from "dotenv"
import express from "express"
import morgan from "morgan"
import { storeRouter } from "./routes/StoreRoutes"
import { adminRouter } from "./routes/AdminRoutes"
import { authRouter } from "./routes/AuthRoutes"
import { corsOptions } from "./config/cors"
import cors from "cors"

dotenv.config()

export const server = express()
server.use(cors(corsOptions))
server.use(morgan("dev"))
server.use(express.json())

server.use('/api/store',storeRouter)
server.use('/api/admin',adminRouter)
server.use('/api/auth',authRouter)