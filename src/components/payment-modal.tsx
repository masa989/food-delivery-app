import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function PaymentModal() {
  return (
    <Dialog>
      <DialogTrigger>お支払い方法</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>登録されたお支払い方法が選べます。</DialogTitle>
          <DialogDescription>
            現在はテスト版のため、実際のお支払いはできません。
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
