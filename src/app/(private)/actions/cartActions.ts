"use server"
import { getPlaceDetails } from "@/lib/restaurants/api";
import { Cart, Menu } from "@/types";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

type addToCartActionResponse =
  | { type: "new", cart: Cart }
  | { type: "update", id: number }


export async function addToCartAction(
  selectedItem: Menu,
  quantity: number,
  restaurantId: string
): Promise<addToCartActionResponse> {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: existingCart, error: existingCartError } = await supabase
    .from("carts")
    .select("id")
    .match({ user_id: user.id, restaurant_id: restaurantId })
    .maybeSingle()

  if (existingCartError) {
    console.error("カートの取得に失敗しました", existingCartError)
    throw new Error("カートの取得に失敗しました")
  }

  //既存のカートが存在しない場合、カートを新規作成する
  if (!existingCart) {
    const { data: newCart, error: newCartError } = await supabase
      .from("carts")
      .insert({
        restaurant_id: restaurantId,
        user_id: user.id
      })
      .select("id")
      .single()
    //select(id)とすることで新しく作成したカートのidを取得できる


    if (newCartError) {
      console.error("カートの作成に失敗しました", newCartError)
      throw new Error("カートの作成に失敗しました")
    }

    //新しく作成したカートの情報を定数化
    const newCartId = newCart.id

    //カートの中にアイテムを追加
    const { error: newItemError } = await supabase.from("cart_items").insert({
      quantity: quantity,
      cart_id: newCartId,
      menu_id: selectedItem.id
    })

    if (newItemError) {
      console.error("カートアイテムの追加に失敗しました", newItemError)
      throw new Error("カートアイテムの追加に失敗しました")
    }

    const { data: insertedCart, error: insertedCartError } = await supabase
      .from('carts')
      .select(`
    id,
    restaurant_id,
    cart_items (
      id,
      quantity,
      menus (
        id,
        name,
        price,
        image_path
      )
    )
  `).match({
        "user_id": user.id,
        "id": newCartId,
      }).single()

    if (insertedCartError) {
      console.error("カートデータの取得に失敗しました", insertedCartError)
      throw new Error(`カートデータの取得に失敗しました${insertedCartError}`)
    }

    const { data: restaurantData, error } = await getPlaceDetails(
      restaurantId,
      ["displayName", "photos"]
    )

    if (error || !restaurantData) {
      throw new Error(`レストランデータの取得に失敗しました。${error}`)
    }

    const updatedCart: Cart = {
      ...insertedCart,
      cart_items: insertedCart.cart_items.map((item) => {
        const { image_path, ...restMenus } = item.menus
        const bucket = supabase.storage.from("menus")
        const publicUrl = bucket.getPublicUrl(item.menus.image_path).data.publicUrl
        return {
          ...item,
          menus: {
            ...restMenus,
            photoUrl: publicUrl
          }
        }
      }),
      restaurantName: restaurantData.displayName,
      photoUrl: restaurantData.photoUrl ?? "/no_image.png",
    }
    return { type: "new", cart: updatedCart }
  }
  //既存カートが存在する場合、アイテムを追加 or 数量を更新
  const { data, error: upsertError } = await supabase
    .from("cart_items")
    .upsert({
      quantity: quantity,
      cart_id: existingCart.id,
      menu_id: selectedItem.id,
    }, { onConflict: "menu_id,cart_id" }
    ).select("id").single()

  if (upsertError) {
    console.error("カートアイテムの追加・更新に失敗しました", upsertError)
    throw new Error("カートアイテムの追加・更新に失敗しました")
  }

  return { type: "update", id: data.id }

}


export async function updateCartItemAction(quantity: number, cartItemId: number, cartId: number) {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  //削除処理
  if (quantity === 0) {
    const { count, error } = await supabase
      .from("cart_items")
      .select("*", { count: "exact", head: true })
      .eq("cart_id", cartId)

    if (error) {
      console.error("カートの取得に失敗しました", error)
      throw new Error("カートの取得に失敗しました")
    }

    //カート自体を削除
    if (count === 1) {
      const { error: deleteCartError } = await supabase
        .from("carts")
        .delete()
        .match({ user_id: user.id, id: cartId, })

      if (deleteCartError) {
        console.error("カートの削除に失敗しました", deleteCartError)
        throw new Error("カートの削除に失敗しました")
      }

      return
    }

    //カートは削除せずアイテムのみを削除
    const { error: deleteItemError } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId)

    if (deleteItemError) {
      console.error("カートアイテムの削除に失敗しました", deleteItemError)
      throw new Error("カートアイテムの削除に失敗しました")
    }

    return
  }
  //数量更新
  const { error: updateError } = await supabase
    .from("cart_items")
    .update({
      quantity: quantity
    })
    .eq("id", cartItemId)

  if (updateError) {
    console.error("カートアイテムの更新に失敗しました", updateError)
    throw new Error("カートアイテムの更新に失敗しました")
  }
}


export function checkoutAction(cartId: number) {
  //cartsとcart_itemsのデータを取得
  //ordersテーブルにデータを挿入
  //orders_itemsテーブルにデータを挿入
  //カートデータを削除
}
