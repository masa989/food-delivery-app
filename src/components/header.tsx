
import { Suspense } from 'react'
import Link from "next/link"

import MenuSheet from '@/components/menu-sheet'
import PlaceSearchBar from './place-search-bar'
import AddressModal from './address-modal'
import { fetchLocation } from '@/lib/restaurants/api'
import { connection } from 'next/server'
import Cart from './cart'

export default async function Header() {
  await connection();
  const { lat, lng } = await fetchLocation()
  return (
    <header className="bg-white h-16 fixed top-0 left-0 w-full bg-background z-50">
      <div className="flex items-center h-full space-x-4 px-4 max-w-[1920px] mx-auto">
        <Suspense fallback={<div className="size-9" />}>
          <MenuSheet />
        </Suspense>
        <div className="font-bold">
          <Link href={"/"}>Delivery APP</Link>
        </div>
        <AddressModal />
        <div className="flex-1 ">
          <PlaceSearchBar lat={lat} lng={lng} />
        </div>

        <Cart />
      </div>
    </header>
  )
}
