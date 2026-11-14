
import { connection } from 'next/server'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Bookmark, Heart, Menu } from 'lucide-react'
import { Button } from './ui/button'
import Link from "next/link"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import { logout } from "@/app/(auth)/login/actions"

export default async function MenuSheet() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }
  const { avatar_url, full_name } = user.user_metadata


  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="icon" />}>
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-6">
        {/* <SheetHeader>
          <SheetTitle>メニュー情報</SheetTitle>
          <SheetDescription>ユーザー情報とメニュー情報を表示</SheetDescription>
        </SheetHeader> */}

        {/* ユーザー情報エリア */}
        <div className="flex items-center gap-5">
          <Avatar>
            <AvatarImage src={avatar_url} />
            <AvatarFallback>ユーザー名</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-bold">{full_name}</div>
            <div>
              <Link href={"#"} className="text-green-500 text-xs">アカウントを管理する</Link>
            </div>
          </div>
        </div>

        {/* メニューエリア */}
        <ul className="space-y-4">
          <li>
            <Link href={"orders"} className="flex items-center gap-4">
              <Bookmark fill="bg-primary" />
              <span className="font-bold">ご注文内容</span>
            </Link>
          </li>
          <li>
            <Link href={"favorites"} className="flex items-center gap-4">
              <Heart fill="bg-primary" />
              <span className="font-bold">お気に入り</span>
            </Link>
          </li>
        </ul>

        <SheetFooter>
          <form>
            <Button formAction={logout} type="submit" className="w-full">ログアウト</Button>
          </form>

        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
