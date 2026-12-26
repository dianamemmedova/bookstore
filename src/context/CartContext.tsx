import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { api, ApiError } from '../lib/api'
import { mapBook } from '../services/bookService'
import type { ApiBook } from '../services/bookService'
import { useAuth } from './AuthContext'
import type { CartItem } from '../types/cart'

// Backend-in səbət formatı (GET /cart, PUT/DELETE /cart/items/:id)
interface ApiCart {
  items: { bookId: number; quantity: number; book: ApiBook; available: boolean }[]
  itemCount: number
  subtotal: number
}

function toCartItems(cart: ApiCart): CartItem[] {
  return cart.items.map(({ bookId, quantity, book, available }) => {
    const b = mapBook(book)
    return {
      id: String(bookId),
      title: b.title,
      author: b.authors[0] ?? 'Naməlum müəllif',
      cover: b.coverUrl ?? '',
      price: b.price ?? 0,
      originalPrice: b.originalPrice,
      discountPercent: b.discountPercent,
      genre: b.subjects[0] ?? '',
      rating: 0,
      description: b.description ?? '',
      year: b.firstPublishYear ?? 0,
      pages: b.pages ?? 0,
      quantity,
      available,
    }
  })
}

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : 'Xəta baş verdi')

// --- Qonaq səbəti (localStorage) ---
// Qiymətlər yalnız göstərmək üçündür. Sifariş zamanı server qiyməti bazadan özü hesablayır.
const GUEST_KEY = 'guest_cart'

function readGuest(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

function writeGuest(items: CartItem[]) {
  try {
    if (items.length === 0) localStorage.removeItem(GUEST_KEY)
    else localStorage.setItem(GUEST_KEY, JSON.stringify(items))
  } catch { /* localStorage dolubsa və ya bağlıdırsa, səbət yalnız yaddaşda qalır */ }
}

// Əməliyyat uğurludursa null, olmasa istifadəçiyə göstəriləcək mesaj qaytarır
type Result = Promise<string | null>

interface CartContextValue {
  items: CartItem[]
  loading: boolean
  addToCart: (item: Omit<CartItem, 'quantity'>) => Result
  removeFromCart: (id: string) => Result
  updateQty: (id: string, qty: number) => Result
  clearCart: () => Result
  reloadCart: () => Promise<void>
  isInCart: (id: string) => boolean
  total: number
  count: number
  totalItems: number
}

const CartContext = createContext<CartContextValue | null>(null)

// Giriş edibsə səbət serverdə saxlanır (hər istifadəçiyə ayrıca), qonağın səbəti localStorage-dədir.
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [items, setItems] = useState<CartItem[]>(() => readGuest())
  const [loading, setLoading] = useState(false)
  // Ardıcıl sorğularda köhnə cavab yenisini əzməsin deyə
  const seq = useRef(0)

  const apply = useCallback((cart: ApiCart, mySeq: number) => {
    if (mySeq === seq.current) setItems(toCartItems(cart))
  }, [])

  // Qonaq səbətini bazaya köçürür: serverdəki say + qonağın sayı. Stok çatmayan kitab buraxılır.
  const mergeGuestCart = useCallback(async () => {
    const guest = readGuest()
    if (guest.length === 0) return
    // Əvvəlcə təmizlənir ki, ikinci dəfə köçürülməsin (məsələn, effect iki dəfə işləsə)
    writeGuest([])
    let server: ApiCart | null = null
    try { server = await api<ApiCart>('/cart') } catch { /* serverdəki səbət oxunmasa, qonağın sayı ilə davam edirik */ }
    for (const g of guest) {
      const existing = server?.items.find((i) => String(i.bookId) === g.id)?.quantity ?? 0
      try {
        await api<ApiCart>(`/cart/items/${g.id}`, { method: 'PUT', body: { quantity: existing + g.quantity } })
      } catch { /* bu kitab köçürülmədi (stok və s.), qalanları davam edir */ }
    }
  }, [])

  const reloadCart = useCallback(async () => {
    if (userId === null) { setItems(readGuest()); return }
    const mySeq = ++seq.current
    setLoading(true)
    try {
      await mergeGuestCart()
      apply(await api<ApiCart>('/cart'), mySeq)
    } catch { /* səbət yüklənməsə boş qalır, səhifə işləməyə davam edir */ }
    finally { if (mySeq === seq.current) setLoading(false) }
  }, [userId, apply, mergeGuestCart])

  // İstifadəçi dəyişəndə (giriş/çıxış) səbət yenidən yüklənir
  useEffect(() => { void reloadCart() }, [reloadCart])

  // Qonaq üçün: yeni siyahını həm yaddaşa, həm localStorage-ə yazır
  const saveGuest = useCallback((next: CartItem[]) => {
    writeGuest(next)
    setItems(next)
  }, [])

  const setQuantity = useCallback(async (id: string, qty: number): Result => {
    if (userId === null) {
      saveGuest(items.map((i) => (i.id === id ? { ...i, quantity: qty } : i)))
      return null
    }
    const mySeq = ++seq.current
    try {
      apply(await api<ApiCart>(`/cart/items/${id}`, { method: 'PUT', body: { quantity: qty } }), mySeq)
      return null
    } catch (e) { return errorText(e) }
  }, [userId, items, apply, saveGuest])

  const addToCart = useCallback(async (item: Omit<CartItem, 'quantity'>): Result => {
    const existing = items.find((i) => i.id === item.id)
    if (userId === null) {
      saveGuest(
        existing
          ? items.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))
          : [...items, { ...item, quantity: 1, available: true }],
      )
      return null
    }
    return setQuantity(item.id, (existing?.quantity ?? 0) + 1)
  }, [userId, items, setQuantity, saveGuest])

  const updateQty = useCallback((id: string, qty: number): Result => {
    if (qty < 1) return Promise.resolve(null)
    return setQuantity(id, qty)
  }, [setQuantity])

  const removeFromCart = useCallback(async (id: string): Result => {
    if (userId === null) {
      saveGuest(items.filter((i) => i.id !== id))
      return null
    }
    const mySeq = ++seq.current
    try {
      apply(await api<ApiCart>(`/cart/items/${id}`, { method: 'DELETE' }), mySeq)
      return null
    } catch (e) { return errorText(e) }
  }, [userId, items, apply, saveGuest])

  const clearCart = useCallback(async (): Result => {
    if (userId === null) {
      saveGuest([])
      return null
    }
    ++seq.current
    try {
      await api('/cart', { method: 'DELETE' })
      setItems([])
      return null
    } catch (e) { return errorText(e) }
  }, [userId, saveGuest])

  const isInCart = useCallback((id: string) => items.some((i) => i.id === id), [items])

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{
      items, loading, addToCart, removeFromCart, updateQty, clearCart, reloadCart,
      isInCart, total, count, totalItems: count,
    }}>
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}