"use client"

import React from 'react'
import { CategoryType } from './categories'
import Image from 'next/image'

interface CategoryProps {
  category: CategoryType,
  onClick: (category: string) => void
}

export default function Category({ category, onClick }: CategoryProps) {
  return (
    <div onClick={() => onClick(category.type)}>
      <div className='relative aspect-square overflow-hidden rounded-full'>
        <Image
          src={category.imageUrl}
          fill
          alt={category.categoryName}
          className='object-cover scale-75'
          sizes="(max-width: 1280px) 10vw, 97px"
        />

      </div>
      <div className='text-center mt-2 '>
        <p className='text-xs truncate'>{category.categoryName}</p>
      </div>
    </div>
  )
}
