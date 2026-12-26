import type { GiftCardProduct } from '../services/giftCardService'

// Kart növləri artıq backend-dən gəlir (services/giftCardService.ts). Burada yalnız dizayn sabitləri qalır.
export interface CardCategory {
  title: string
  cards: GiftCardProduct[]
}

export interface TopNav {
  label: string
  icon: string
  color: string
}

export const CARD_COLORS = [
  { bg: '#1a2e3d', chip: '#c9a454', text: '#c9a454', label: 'white' },
  { bg: '#1a3d2e', chip: '#6fcf97', text: '#6fcf97', label: 'white' },
  { bg: '#2d1a3d', chip: '#bb86fc', text: '#bb86fc', label: 'white' },
  { bg: '#3d2a10', chip: '#f6c90e', text: '#f6c90e', label: 'white' },
  { bg: '#0d1f3c', chip: '#60a5fa', text: '#60a5fa', label: 'white' },
  { bg: '#3d1010', chip: '#f87171', text: '#f87171', label: 'white' },
] as const

export const topNav: TopNav[] = [
  { label: 'Fiziki Kart',    icon: 'credit-card',    color: '#c9a96e' },
  { label: 'eHədiyyə Kartı', icon: 'mail',           color: '#3d5a6b' },
  { label: 'Mağaza Kartı',   icon: 'building-store', color: '#c9a96e' },
  { label: 'Xüsusi Kart',    icon: 'gift',           color: '#3d5a6b' },
]
