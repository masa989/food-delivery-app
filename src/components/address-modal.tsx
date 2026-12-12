"use client"
import React, { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { useDebouncedCallback } from 'use-debounce'
import { v4 as uuidv4 } from 'uuid';
import { Address, AddressSuggestion } from '@/types'
import { AlertCircle, LoaderCircle, MapPin, Trash2 } from 'lucide-react'
import { deleteAddressAction, selectAddressAction, selectSuggestionAction } from '@/app/(private)/actions/addressActions'
import useSWR from 'swr'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { Button } from './ui/button'
// import { RestaurantSuggestion } from '@/types'

interface AddressResponse {
  addressList: Address[],
  selectedAddress: Address
}

export default function AddressModal() {
  const [open, setOpen] = useState(false)
  const [inputText, setInputText] = useState("")
  const [sessionToken, setSessionToken] = useState(uuidv4())
  const [suggesions, setSuggesions] = useState<AddressSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const router = useRouter();

  //useDebouncedCallbackで囲うとデバウンス機能をつけられる
  const fetchSuggestions = useDebouncedCallback(async (input: string) => {
    if (!input.trim()) {
      setSuggesions([])
      return
    }
    console.log(input)
    try {
      const response = await fetch(`/api/address/autocomplete?input=${input}&sessionToken=${sessionToken}`)//APIを呼び出す

      if (!response.ok) {
        const errorData = await response.json()
        setErrorMessage(errorData.error)
        return
      }
      setErrorMessage(null)

      //サジェストデータをdataに代入する
      const data: AddressSuggestion[] = await response.json()
      setSuggesions(data)

      console.log("suggestion_data", data)

    } catch (error) {
      console.error(error)
      setErrorMessage("予期せぬエラーが発生しました")
    } finally {
      setIsLoading(false)
    }
  }, 500)

  useEffect(() => {
    //inputが空、もしくは空白の場合、サジェストを非表示にする
    if (!inputText.trim()) {
      setSuggesions([])
      return
    }
    setIsLoading(true)
    //サジェストを表示する
    //サジェストの内容で検索をかける
    fetchSuggestions(inputText)
  }, [inputText])

  //ルートハンドラーズを呼び出しデータを取得する
  const fetcher = async (url: string) => {
    const response = await fetch(url)

    if (!response.ok) {
      const errorData = await response.json()

      throw new Error(errorData.error)
    }

    const data = await response.json()
    return data
  }

  const {
    data,
    error,
    isLoading: loading,
    mutate
  } = useSWR<AddressResponse>(`/api/address`, fetcher)
  // console.log("swr_data", data)

  if (error) {
    console.error(error)
    return <div>{error.message}</div>
  }
  if (loading) return <div>loading...</div>

  const handleSelectSuggestion = async (suggestion: AddressSuggestion) => {
    console.log(suggestion)

    try {
      //serverActions呼び出し
      await selectSuggestionAction(suggestion, sessionToken)
      setSessionToken(uuidv4())

      setInputText("")

      mutate()
    } catch (error) {
      console.error(error)
      alert("予期せぬエラーが発生しました")
    }
  }


  const handleSelectAddress = async (address: Address) => {
    try {
      await selectAddressAction(address.id);
      mutate();
      setOpen(false);
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("予期せぬエラーが発生しました");
    }
  };

  const handleDeleteAddress = async (addressId: number) => {
    console.log("addressId", addressId)

    const ok = window.confirm("この住所を削除しますか")
    if (!ok) {
      return
    }

    try {
      const selectedAddressId = data?.selectedAddress?.id
      await deleteAddressAction(addressId)
      mutate()
      if (selectedAddressId === addressId) {
        router.refresh();
      }

    } catch (error) {
      console.error(error);
      alert("予期せぬエラーが発生しました");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(open) => setOpen(open)}>
      <DialogTrigger>{data?.selectedAddress ? data.selectedAddress.name : "住所を選択"}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>住所</DialogTitle>
          <DialogDescription className="sr-only">
            住所を登録と選択
          </DialogDescription>
        </DialogHeader>

        <Command shouldFilter={false}>
          <div className='bg-muted mb-4 rounded-lg'>
            <CommandInput
              onValueChange={setInputText}
              placeholder="Type a command or search..."
              value={inputText}
            />
          </div>

          <CommandList>
            {inputText ? (
              //サジェスチョンを表示
              <>
                <CommandEmpty>
                  <div className='flex items-center justify-center'>
                    {isLoading ? <LoaderCircle className='animate-spin' /> : errorMessage ? (
                      <div className='flex items-center text-destructive gap-2'>
                        <AlertCircle />
                        {errorMessage}
                      </div>
                    ) : (
                      "住所が見つかりません"
                    )}
                  </div>
                </CommandEmpty>
                {suggesions.map((suggestion, index) => (
                  <CommandItem
                    onSelect={() => handleSelectSuggestion(suggestion)}
                    className='p-5'
                    key={index}
                  >
                    <MapPin />
                    <div>
                      <p className='font-bold'>{suggestion.placeName}</p>
                      <p className='text-muted-foreground'>{suggestion.address_text}</p>
                    </div>
                  </CommandItem>
                ))}
              </>
            ) : (
              //登録済みの住所を表示
              <>
                <h3 className='font-bold text-lg mb-2'>保存済みの住所</h3>
                {data?.addressList.map((address, index) => (
                  <CommandItem
                    onSelect={() => handleSelectAddress(address)}
                    className={cn('p-5 justify-between items-center', address.id === data?.selectedAddress?.id && "bg-muted")}
                    key={address.id}
                  >
                    <div>
                      <p className='font-bold'>{address.name}</p>
                      <p>{address.address_text}</p>
                    </div>
                    <Button
                      size={"icon"}
                      variant={"ghost"}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteAddress(address.id)
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </CommandItem>
                ))}
              </>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog >
  )
}
