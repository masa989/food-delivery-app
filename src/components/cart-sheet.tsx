import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { ShoppingCart, Trash2 } from "lucide-react";

import { Cart, CartItem } from '@/types'
import React from 'react'
import Image from "next/image";
import { Button } from "./ui/button";
import Link from "next/link";
import { updateCartItemAction } from "@/app/(private)/actions/cartActions";
import { KeyedMutator } from "swr";
import { calculateItemTotal, calculateSubTotal } from "@/lib/cart/utils";

interface CartSheetProps {
  cart: Cart | null,
  count: number,
  isOpen: boolean,
  closeCart: () => void,
  openCart: () => void,
  mutateCart: KeyedMutator<Cart[]>
}


export default function CartSheet({ cart, count, isOpen, closeCart, openCart, mutateCart }: CartSheetProps) {
  // const calculateItemTotal = (item: CartItem) => {
  //   return item.quantity * item.menus.price
  // }
  // const calculateSubTotal = (cartItem: CartItem[]) => {
  //   return cartItem.reduce((sum, item) => sum + calculateItemTotal(item), 0)
  // }

  const handleUpdateCartItem = async (value: string, cartItemId: number) => {

    if (!cart) return

    const quantity = Number(value)
    try {
      await updateCartItemAction(quantity, cartItemId, cart.id)
      const copyCart = { ...cart }


      if (quantity === 0) {
        //削除処理

        if (cart.cart_items.length === 1) {

          //カート自体を削除
          closeCart()

          setTimeout(() => {
            mutateCart((prevCarts) => {
              //同じカート以外を指定する
              return prevCarts?.filter((c) => c.id !== cart.id)
            }, false)
          }, 250);
          return
        }


        //カート内のアイテムを削除
        copyCart.cart_items = copyCart.cart_items.filter((cartItem) => {
          //カートのアイテム一覧のIDと削除対象のアイテムIDを比較し一致しないもの以外を取得
          cartItem.id !== cartItemId
        })

        //mutateで現在のカートをprevCartsで受け取る
        //cartIDが作成したばかりのcopyCartIdと一致する場合copyCartの値を返す。それ以外の更新しないカート情報は前のデータであるcartを返す
        mutateCart((prevCarts) => {
          return prevCarts?.map((cart) => cart.id === copyCart.id ? copyCart : cart)
        }, false)
        return
      }

      //数量更新
      copyCart.cart_items = copyCart.cart_items?.map((item) => item.id === cartItemId ? { ...item, quantity: quantity } : item)

      mutateCart((prevCarts) => {
        return prevCarts?.map((cart) => cart.id === copyCart.id ? copyCart : cart)
      }, false)

      return

    } catch (error) {
      console.error(error)
      alert("エラーが発生しました")
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => open ? openCart() : closeCart()}>
      <SheetTrigger className="relative cursor-pointer">
        <ShoppingCart />
        <span className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 bg-green-700 rounded-full size-4 text-xs text-primary-foreground flex items-center justify-center">
          {count}
        </span>
      </SheetTrigger>

      <SheetContent className="p-6">
        <SheetHeader className="sr-only">
          <SheetTitle>カート</SheetTitle>
          <SheetDescription>
            カート内の商品を確認・編集できます。購入手続きに進むには「お会計に進む」へ。
          </SheetDescription>
        </SheetHeader>

        {cart ? (
          <>
            <div className="flex justify-between items-center gap-4">
              <SheetClose className="text-left" >
                <Link
                  href={`/restaurant/${cart.restaurant_id}`}
                  className="font-bold text-2xl"
                >{cart.restaurantName}</Link>
              </SheetClose>
              <Tooltip>
                <TooltipTrigger render={
                  <Button
                    variant="ghost"
                    className="w-fit capitalize"
                    size="icon"
                  >
                    <Trash2 color="red" />
                  </Button>
                } />
                <TooltipContent>
                  <p>ゴミ箱を空にする</p>
                </TooltipContent>
              </Tooltip>
            </div>

            {/* メニューエリア */}
            <ul className="flex-1 overflow-y-auto">
              {cart.cart_items.map((item) => (
                <li className="border-b py-5" key={item.id}>
                  <div className="flex items-center justify-between">
                    <p>{item.menus.name}</p>
                    <div className="relative w-[72px] h-[72px]">
                      <Image
                        src={item.menus.photoUrl}
                        alt={item.menus.name}
                        fill
                        sizes="72px"
                        className="object-cover rounded"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <label htmlFor={`quantity-${item.id}`} className="sr-only">
                      数量
                    </label>
                    <select
                      id={`quantity-${item.id}`}
                      name="quantity"
                      value={item.quantity}
                      onChange={(e) => handleUpdateCartItem(e.target.value, item.id)}
                      className="border rounded-full pr-8 pl-4 bg-muted h-9"
                    >
                      <option value="0">削除する</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                    </select>
                    <p>￥{calculateItemTotal(item).toLocaleString()}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex justify-between items-center font-bold text-lg">
              <div>小計</div>
              <div>{calculateSubTotal(cart.cart_items).toLocaleString()}</div>
            </div>
            <SheetClose render={<Button>
              <Link href={`/restaurant/${cart.restaurant_id}/checkout`}>お会計に進む</Link>
            </Button>}>

            </SheetClose>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <Image
              src={"/images/trolley.png"}
              width={192}
              height={192}
              alt="カート"
            />
            <h2 className="text-xl font-bold">商品をカートに追加しよう</h2>
            <SheetClose render={<Button className="rounded-full" />}>
              お買い物を開始する
            </SheetClose>

          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
