import { login } from '@/app/(auth)/login/actions'

import { Button } from "@/components/ui/button"

export default function LoginPage() {
  return (
    <form>
      <Button
        variant={"destructive"}
        size={"lg"}
        formAction={login}
        type="submit">
        login
      </Button>
    </form>
  )
}
