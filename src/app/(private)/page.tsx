import Image from "next/image";

import Section from "@/components/section";
import CarouselContainer from '@/components/carousel-container'
import RestaurantCard from '@/components/restaurant-card'
import { fetchRamenRestaurants } from '@/lib/restaurants/api'

export default async function Home() {
  const { data: nearybyRamenRestaurants, error } = await fetchRamenRestaurants()

  return (
    <>
      {!nearybyRamenRestaurants ? (
        <p>{error}</p>
      ) : nearybyRamenRestaurants.length > 0 ? (
        <Section title="近くのラーメン店">
          <CarouselContainer slideToShow={4}>
            {nearybyRamenRestaurants.map((restaurant, index) => (
              <RestaurantCard key={index} restaurant={restaurant} />
            ))}
          </CarouselContainer>
        </Section>
      ) : (
        <p>近くにラーメン店がありません</p>
      )}

    </>
  )
}
