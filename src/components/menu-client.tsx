"use client"
import React from 'react'
import CarouselContainer from './carousel-container'
import Link from 'next/link'
import { useModal } from '@/app/context/modalContext'
import MenuCard from './menu-card'
import { Menu } from '@/types'

interface MenuClientProps {
  restaurantId: string,
  menus: Menu[]
}

export default function MenuClient({ menus, restaurantId }: MenuClientProps) {
  const { openModal } = useModal()

  return (
    <CarouselContainer slideToShow={6}>
      {menus.map((menu, index) => (
        <Link
          href={`/restaurant/${restaurantId}`}
          key={index}
        >
          <MenuCard
            menu={menu}
            onClick={openModal}
          />
        </Link>
      ))}
    </CarouselContainer>
  )
}
