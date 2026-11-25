"use server"
import { getPlaceDetails } from "@/lib/restaurants/api";
import { AddressSuggestion } from "@/types";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export async function selectSuggestionAction(suggestion: AddressSuggestion, sessionToken: string) {
  console.log(suggestion)

  const { data: locationData, error } = await getPlaceDetails(suggestion.placeId, ["location"], sessionToken)


  const supabase = await createClient()

  console.log("locationData", locationData)

  if (error || !locationData || !locationData.location || !locationData.location.latitude || !locationData.location.longitude) {
    throw new Error("住所情報を取得できませんでした")
  }


  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect("/login")
  }

  //データベースに保存処理
  const { data: newAddress, error: insertError } = await supabase.from("addresses").insert({
    name: suggestion.placeName,
    address_text: suggestion.address_text,
    latitude: locationData.location.latitude,
    longitude: locationData.location.longitude,
    user_id: user.id
  }).select("id").single()
  //.select("id").singleで今作成したデータのidがdataで取得できる

  if (insertError) {
    console.error("住所の保存に失敗しました", insertError)
    throw new Error("住所の保存に失敗しました")
  }

  //profilesのidを更新する
  const { error: updateError } = await supabase.from("profiles").update({
    selected_address_id: newAddress.id,
  }).eq("id", user.id)
  //eqでidをもとにuser.idを更新する

  if (updateError) {
    console.error("プロフィールの更新に失敗しました", updateError)
    throw new Error("プロフィールの更新に失敗しました")
  }
}
