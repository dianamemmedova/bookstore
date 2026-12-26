import { api } from '../lib/api'

// Backend-in kart növü formatı (GET /gift-cards/products)
export interface GiftCardProduct {
  id: number
  title: string
  subtitle: string
  category: string
  minAmount: number // AZN
  maxAmount: number // AZN
  colorIndex: number
}

// Alınmış kart (POST /gift-cards/purchase, GET /gift-cards/mine)
export interface PurchasedGiftCard {
  id: number
  code: string
  initial: number // AZN
  balance: number // AZN
  expiresAt: string | null
  recipientName: string | null
  message: string | null
  createdAt: string
  product?: { id: number; title: string; colorIndex: number } | null
}

export interface PurchaseInput {
  productId: number
  amount: number
  recipientName?: string
  recipientEmail?: string
  message?: string
}

export async function fetchGiftCardProducts(): Promise<GiftCardProduct[]> {
  const res = await api<{ items: GiftCardProduct[] }>('/gift-cards/products', { auth: false })
  return res.items
}

export function purchaseGiftCard(input: PurchaseInput): Promise<PurchasedGiftCard> {
  return api<PurchasedGiftCard>('/gift-cards/purchase', { method: 'POST', body: input })
}

export async function fetchMyGiftCards(): Promise<PurchasedGiftCard[]> {
  const res = await api<{ items: PurchasedGiftCard[] }>('/gift-cards/mine')
  return res.items
}

// 4521 1234 5678 9012
export const formatCardCode = (code: string) => code.replace(/(\d{4})(?=\d)/g, '$1 ')
