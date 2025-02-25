import { Drink, User } from "@prisma/client";

export type DrinksWithDiscount = Drink & {
    discount: number
}

export type RequestUser = Pick<User, 'email' | 'address' | 'id' | 'name' | 'phone' | 'isAdmin'>

export enum SortBy {
    POPULARITY = "popularity",
    PRICE = "price",
    NAME = "name",
    DISCOUNT = "discount"
}