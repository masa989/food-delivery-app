
import { Suspense } from 'react'
import Link from "next/link"

import MenuSheet from '@/components/menu-sheet'

export default function Header() {
  return (
    <header className="bg-white h-16 fixed top-0 left-0 w-full bg-background z-50">
      <div className="flex items-center h-full space-x-4 px-4 max-w-[1920px] mx-auto">
        <Suspense fallback={<div className="size-9" />}>
          <MenuSheet />
        </Suspense>
        <div className="font-bold">
          <Link href={"/"}>Delivery APP</Link>
        </div>
        <div>住所を選択</div>
        <div className="flex-1 bg-yellow-200">検索バー</div>
        <div>カート</div>
      </div>
    </header>
  )
}
