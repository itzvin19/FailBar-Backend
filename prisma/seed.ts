import { PrismaClient } from "@prisma/client";
import { category } from "./data/categories";
import { drinks } from "./data/drinks";
import { types } from "./data/types";
import { status } from "./data/status";

const prisma = new PrismaClient();

async function main() {
    try {
        // 1. Crear las categorías
        await prisma.category.createMany({
            data: category,
        });

        // 2. Crear los tipos de bebidas
        await prisma.type.createMany({
            data: types,
        });

        // 3. Crear las bebidas (dependen de Category y Type)
        await prisma.drink.createMany({
            data: drinks,
        });

        await prisma.status.createMany({
            data:status
        })

        console.log("Datos insertados correctamente.");
    } catch (error) {
        console.error("Error al insertar datos:", error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();