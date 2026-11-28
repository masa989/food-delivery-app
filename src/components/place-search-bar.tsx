"use client"
import React, { useEffect, useRef, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce';
import { v4 as uuidv4 } from 'uuid';

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { RestaurantSuggestion } from '@/types';
import { AlertCircle, LoaderCircle, MapPin, Search } from 'lucide-react';
import { Router } from 'next/router';
import { useRouter } from 'next/navigation';

interface PlaceSearchBarProps {
  lat: number,
  lng: number
}

export default function PlaceSearchBar({ lat, lng }: PlaceSearchBarProps) {
  const [open, setOpen] = useState(false)
  const [inputText, setInputText] = useState("")
  const [sessionToken, setSessionToken] = useState(uuidv4())
  const [suggesions, setSuggesions] = useState<RestaurantSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const router = useRouter()

  const clickedOnItem = useRef(false)

  const handleBlur = () => {
    if (clickedOnItem.current) {
      clickedOnItem.current = false
      return
    }
    //input以外の場所がクリックされた場合、サジェストを非表示にする
    setOpen(false)
  }
  const handleFocus = () => {
    //インプットテキストが入っている場合、サジェストを表示する
    if (inputText) {
      setOpen(true)
    }
  }

  const handleSelectSuggestion = (suggestion: RestaurantSuggestion): void => {
    console.log("suggesion", suggestion)

    if (suggestion.type === 'placePrediction') {
      router.push(`/restaurant/${suggestion.placeId}?sessionToken=${sessionToken}`)
      setSessionToken(uuidv4())
    } else {
      //検索結果ページに移動
      router.push(`/search?restaurant=${suggestion.placeName}`)
    }
    setOpen(false)
  }

  //useDebouncedCallbackで囲うとデバウンス機能をつけられる
  const fetchSuggestions = useDebouncedCallback(async (input: string) => {
    if (!input.trim()) {
      setSuggesions([])
      return
    }
    console.log(input)
    try {
      const response = await fetch(`/api/restaurant/autocomplete?input=${input}&sessionToken=${sessionToken}&lat=${lat}&lng=${lng}`)//APIを呼び出す

      if (!response.ok) {
        const errorData = await response.json()
        setErrorMessage(errorData.error)
        return
      }
      setErrorMessage(null)

      //サジェストデータをdataに代入する
      const data: RestaurantSuggestion[] = await response.json()
      setSuggesions(data)


    } catch (error) {
      console.error(error)
      setErrorMessage("予期せぬエラーが発生しました")
    } finally {
      setIsLoading(false)
    }
  }, 500)

  //２番目の関数にinputTextを指定するとinputTextの中身が変わった際に処理が実行される
  useEffect(() => {
    //inputが空、もしくは空白の場合、サジェストを非表示にする
    if (!inputText.trim()) {
      setOpen(false)
      setSuggesions([])
      return
    }
    setIsLoading(true)
    //サジェストを表示する
    setOpen(true)
    //サジェストの内容で検索をかける
    fetchSuggestions(inputText)
  }, [inputText])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!inputText.trim()) return
    if (e.key === "Enter") {
      router.push(`/search?restaurant=${inputText}`)
      setOpen(false)
    }

  }

  return (
    <Command onKeyDown={handleKeyDown} className="max-w-sm rounded-lg border overflow-visible bg-muted" shouldFilter={false}>
      <CommandInput
        value={inputText}
        className=''
        placeholder="Type a command or search..."
        onValueChange={(text) => {
          setInputText(text)
        }}
        onBlur={handleBlur}
        onFocus={handleFocus}
      />
      {open && (
        <div className='relative'>
          <CommandList className='absolute bg-background w-full shadow-md rounded-lg'>
            <CommandEmpty>
              <div className='flex items-center justify-center'>
                {isLoading ? <LoaderCircle className='animate-spin' /> : errorMessage ? (
                  <div className='flex items-center text-destructive gap-2'>
                    <AlertCircle />
                    {errorMessage}
                  </div>
                ) : (
                  "レストランが見つかりません"
                )}
              </div>
            </CommandEmpty>
            {suggesions.map((suggesion, index) => (
              <CommandItem
                className='p-5'
                value={suggesion.placeName}
                key={index}
                onSelect={() => handleSelectSuggestion(suggesion)}
                onMouseDown={() => clickedOnItem.current = true}
              >
                {suggesion.type === "queryPrediction" ? <Search /> : <MapPin />}
                <p>{suggesion.placeName}</p>
              </CommandItem>
            ))}
          </CommandList>
        </div>
      )}
    </Command>
  )
}
