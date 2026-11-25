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
import { AddressSuggestion } from '@/types'
import { AlertCircle, LoaderCircle, MapPin } from 'lucide-react'
import { selectSuggestionAction } from '@/app/(private)/actions/addressActions'
// import { RestaurantSuggestion } from '@/types'

export default function AddressModal() {
  const [open, setOpen] = useState(false)
  const [inputText, setInputText] = useState("")
  const [sessionToken, setSessionToken] = useState(uuidv4())
  const [suggesions, setSuggesions] = useState<AddressSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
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

  const handleSelectSuggestion = async (suggestion: AddressSuggestion) => {
    console.log(suggestion)

    try {
      //serverActions呼び出し
      await selectSuggestionAction(suggestion, sessionToken)
      setSessionToken(uuidv4())
    } catch (error) {
      console.error(error)
      alert("予期せぬエラーが発生しました")
    }
  }


  return (
    <Dialog>
      <DialogTrigger>住所を選択</DialogTrigger>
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
                <CommandItem className='p-5'>Calendar</CommandItem>
                <CommandItem className='p-5'>Search Emoji</CommandItem>
                <CommandItem className='p-5'>Calculator</CommandItem>
              </>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
