import { getPlaceDetails } from "@/lib/restaurants/api";
import { Cart } from "@/types";
import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const bucket = supabase.storage.from("menus")

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json(
        { error: "ユーザーが認証されていません" },
        { status: 401 })
    }

    //supabaseからuser_idが一致するcartsテーブルからselectの欄のデータを取得する
    const { data: carts, error: cartsError } = await supabase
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
  `).eq("user_id", user.id)
    // .order("id", {
    //   referencedTable: "cart_items", ascending: true
    // })

    if (cartsError) {
      console.error("カートデータを取得できませんでした", cartsError)
      return NextResponse.json(
        { error: "カートデータを取得できませんでした" },
        { status: 500 })
    }

    console.log("carts", carts)

    //カートで表示する、displayNameとphotosが欲しいため、getPlaceDetailsを呼び出している　Cart型の値を返すPromise
    const Promises = carts.map(async (cart): Promise<Cart> => {
      const { data: restaurantData, error } = await getPlaceDetails(
        cart.restaurant_id,
        ["displayName", "photos"]
      )

      if (error || !restaurantData) {
        throw new Error(`レストランデータの取得に失敗しました。${error}`)
      }

      return {
        ...cart,
        cart_items: cart.cart_items.map((item) => {
          const { image_path, ...restMenus } = item.menus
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
    })

    const results = await Promise.all(Promises)

    //id: 1,
    //restaurant_id: "a",
    //cart_items: [{}, {}],
    //restaurantName: "aa",
    //photoUrl: "a"

    return NextResponse.json(results)

  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "予期せぬエラーが発生しました" },
      { status: 500 }
    )
  }
}
