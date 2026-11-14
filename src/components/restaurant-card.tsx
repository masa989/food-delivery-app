import React from 'react'
import Image from 'next/image'
import { Heart } from 'lucide-react'

export default function RestaurantCard() {
  return (
    <div className='bg-red-200'>

      <div>
        <Image src={"./no_image.png"} />
      </div>
      <div>
        <p>name</p>
        <div>
          <Heart />
        </div>
      </div>
    </div>
  )
}
