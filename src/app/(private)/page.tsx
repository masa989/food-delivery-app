import Image from "next/image";

import Section from "@/components/section";
import CarouselContainer from '@/components/carousel-container'
import RestaurantCard from '@/components/restaurant-card'

export default function Home() {
  return (
    <Section title="近くのお店">
      <CarouselContainer slideToShow={4}>
        {Array.from({ length: 10 }).map((_, index) => (
          [<RestaurantCard key={index} />]
        ))}
      </CarouselContainer>
    </Section>
  )
}
