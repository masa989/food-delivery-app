import React from 'react'
import { type Restaurant } from '@/types/index'
import RestaurantCard from './restaurant-card'

interface RestaurantListProps {
  restaurants: Restaurant[]
}

export default function RestaurantList({ restaurants }: RestaurantListProps) {
  return (
    <ul className='grid grid-cols-4 gap-4'>
      {restaurants.map((restaurant, index) => (
        <RestaurantCard key={index} restaurant={restaurant} />
      ))}
    </ul>
  )
}
