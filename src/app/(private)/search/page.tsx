
import Categories from '@/components/categories';
import RestaurantList from '@/components/restaurant-list';
import { fetchCategoryRestaurants } from '@/lib/restaurants/api';
import React from 'react'

//下記二つは同じ意味
//function SearchPage({ searchParams }) { }

//function SearchPage(props) {
// const searchParams = props.searchParams
// }

// searchParams: { category: "sushi_restaurant" }
// searchParamsは非同期で渡されるようになったため、Promiseが必要
export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ category: string }>
}) {
  //テスト用にデータを入れた
  // searchParams: {
  //   category: "sushi_restaurant";
  // }
  const { category } = await searchParams;
  console.log("cate", category)

  if (category) {
    const { data: categoryRestaurants, error: fetchError } = await fetchCategoryRestaurants(category)
    console.log("categoryRestaurants", categoryRestaurants)


    return (
      <>
        <div className='mb-4'>
          <Categories />
        </div>
        {/* レストラン情報表示 */}
        {!categoryRestaurants ? (
          <p>{fetchError}</p>
        ) : categoryRestaurants.length > 0 ? (
          <RestaurantList restaurants={categoryRestaurants} />
        ) : (
          <p>カテゴリ<strong>{category}</strong>に一致するレストランが見つかりません</p>
        )}
      </>
    )
  }
}
