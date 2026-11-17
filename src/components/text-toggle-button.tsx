"use client";
import React, { useState } from 'react'
import { Button } from './ui/button'


export default function TextToggleButton() {
  const [isExpanded, setIsExpanded] = useState(false);
  const handlechage = () => {
    setIsExpanded((prev) => !prev)
  }

  return (
    <Button onClick={handlechage}>{isExpanded ? "表示を戻す" : "すべて表示"}</Button>
  )
}
