"use server"
import { Menu } from "@/types";

export async function addToCartAction(
  selectedItem: Menu,
  quantity: number,
  restaurantId: string) {
  console.log("server_actions_selectedItem:", selectedItem)
  console.log("quantity:", quantity)
}
