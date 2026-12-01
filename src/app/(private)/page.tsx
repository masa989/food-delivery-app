import Image from "next/image";
import { Suspense } from "react";

import Section from "@/components/section";
import CarouselContainer from '@/components/carousel-container'
import RestaurantCard from '@/components/restaurant-card'
import { fetchLocation, fetchRamenRestaurants, fetchRestaurants } from '@/lib/restaurants/api'
import RestaurantList from '@/components/restaurant-list'
import Categories from '@/components/categories'
import { fetchMenus } from "@/lib/menus/api";
import MenuList from "@/components/menu-list";
import MenuCard from "@/components/menu-card";

export default async function Home() {
  const { lat, lng } = await fetchLocation()
  console.log("lat", lat)
  console.log("lng", lng)

  const { data: nearbyRamenRestaurants, error: nearbyRamenRestaurantsError } = await fetchRamenRestaurants(lat, lng)
  const { data: nearbyRestaurants, error: nearbyRestaurantsError } = await fetchRestaurants(lat, lng)

  const restaurant = nearbyRamenRestaurants?.[0]

  const primaryType = restaurant?.primaryType

  const { data: menus, error: menusError } = primaryType ? await fetchMenus(primaryType) : { data: [] }

  console.log("menus", menus)

  return (

    <>
      {/* カテゴリー表示 */}
      <Suspense fallback={<div>読み込み中...</div>}>
        <Categories />
      </Suspense>

      {/* レストラン情報表示 */}
      {!nearbyRestaurants ? (
        <p>{nearbyRestaurants}</p>
      ) : nearbyRestaurants.length > 0 ? (
        <Section title="近くのレストラン" expandedContent={<RestaurantList restaurants={nearbyRestaurants} />}>
          <CarouselContainer slideToShow={4}>
            {nearbyRestaurants.map((restaurant, index) => (
              <RestaurantCard key={index} restaurant={restaurant} />
            ))}
          </CarouselContainer>
        </Section>
      ) : (
        <p>近くにレストランがありません</p>
      )}

      {/* ラーメン店情報表示 */}
      {!nearbyRamenRestaurants ? (
        <p>{nearbyRamenRestaurantsError}</p>
      ) : nearbyRamenRestaurants.length > 0 ? (
        <Section title="近くのラーメン店" expandedContent={<RestaurantList restaurants={nearbyRamenRestaurants} />}>
          <CarouselContainer slideToShow={4}>
            {nearbyRamenRestaurants.map((restaurant, index) => (
              <RestaurantCard key={index} restaurant={restaurant} />
            ))}
          </CarouselContainer>
        </Section>
      ) : (
        <p>近くにラーメン店がありません</p>
      )}

      {/* メニュー情報表示 */}
      {!menus ? (
        <p>{menusError}</p>
      ) : menus.length > 0 ? (
        <Section
          title={restaurant?.restaurantName}
          expandedContent={<MenuList menus={menus} />}
        >
          <CarouselContainer slideToShow={6}>
            {menus.map((menu, index) => (
              <MenuCard key={index} menu={menu} />
            ))}
          </CarouselContainer>
        </Section>
      ) : (
        <p>メニューがありません</p>
      )}

    </>
  )
}
