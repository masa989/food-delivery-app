"use client"
import React, { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce';
import { v4 as uuidv4 } from 'uuid';

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

export default function PlaceSearchBar() {
  const [open, setOpen] = useState(false)
  const [inputText, setInputText] = useState("")
  const [sessionToken, setSessionToken] = useState(uuidv4())

  const handleBlur = () => {
    //input以外の場所がクリックされた場合、サジェストを非表示にする
    setOpen(false)
  }
  const handleFocus = () => {
    //インプットテキストが入っている場合、サジェストを表示する
    if (inputText) {
      setOpen(true)
    }
  }

  //useDebouncedCallbackで囲うとデバウンス機能をつけられる
  const fetchSuggestions = useDebouncedCallback(async (input: string) => {
    console.log(input)
    try {
      const response = await fetch(`/api/restaurant/autocomplete?input=${input}&sessionToken=${sessionToken}`)//APIを呼び出す

    } catch (error) {
      console.error(error)
    }
  }, 500)

  //２番目の関数にinputTextを指定するとinputTextの中身が変わった際に処理が実行される
  useEffect(() => {
    //inputが空、もしくは空白の場合、サジェストを非表示にする
    if (!inputText.trim()) {
      setOpen(false)
      return
    }
    //サジェストを表示する
    setOpen(true)
    //サジェストの内容で検索をかける
    fetchSuggestions(inputText)
  }, [inputText])

  return (
    <Command className="max-w-sm rounded-lg border overflow-visible bg-muted" shouldFilter={false}>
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
            <CommandEmpty>No results found.</CommandEmpty>

            <CommandItem>Calendar</CommandItem>
            <CommandItem>Search Emoji</CommandItem>
            <CommandItem>Calculator</CommandItem>
          </CommandList>
        </div>
      )}
    </Command>
  )
}
