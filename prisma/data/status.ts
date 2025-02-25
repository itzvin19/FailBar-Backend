import { Status } from "@prisma/client";

export const status :Status[]=[
    {
        id:1,
        name:"payed"
    },
    {
        id:2,
        name:"confirmed"
    },
    {
        id:3,
        name:"completed"
    },
    {
        id:4,
        name:"canceled"
    }
]