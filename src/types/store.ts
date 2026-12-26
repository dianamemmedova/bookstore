export interface Store {
  id: number
  name: string
  address: string
  lat: number
  lng: number
  phone: string
  hours: string
  num: number    // siyahıdakı sıra (1, 2, 3...), kartda nömrə kimi görünür
  image: string  // /stores/store-N.jpg
}

export type EventType = 'Müəllif Tədbiri' | 'Uşaq Tədbiri' | 'Digər'
export type LocationType = 'Mağazada' | 'Virtual'

export interface StoreEvent {
  id: number
  storeId: number
  storeName: string
  locationType: LocationType
  date: string
  time: string
  title: string
  type: EventType
  image: string  // /events/event-N.jpg
}

// Filtrlər URL-dən oxunur (?when=week&type=author,kids&place=virtual&store=3&sort=store) və serverə göndərilir
export type EventWhen = 'all' | 'today' | 'week' | 'month' | 'next' | 'later'
export type EventTypeKey = 'author' | 'kids' | 'other'
export type EventPlaceKey = 'store' | 'virtual'
export type EventSort = 'date' | 'store'

export interface EventFilters {
  when: EventWhen
  types: EventTypeKey[]    // seçilmiş növlər (hamısı seçilibsə filtr yoxdur)
  places: EventPlaceKey[]  // seçilmiş məkanlar
  storeId: number | null
  sort: EventSort
}

export interface EventFilterActions {
  setWhen: (v: EventWhen) => void
  toggleType: (v: EventTypeKey) => void
  togglePlace: (v: EventPlaceKey) => void
  setStoreId: (id: number | null) => void
  setSort: (v: EventSort) => void
  reset: () => void
}
