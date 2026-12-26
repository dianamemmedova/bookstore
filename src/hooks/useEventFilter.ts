import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchEvents } from '../services/storeService'
import { dateRange } from '../utils/date'
import type {
  EventFilterActions, EventFilters, EventPlaceKey, EventSort, EventTypeKey, EventWhen, StoreEvent,
} from '../types/store'

const WHENS: EventWhen[] = ['all', 'today', 'week', 'month', 'next', 'later']
const ALL_TYPES: EventTypeKey[] = ['author', 'kids', 'other']
const ALL_PLACES: EventPlaceKey[] = ['store', 'virtual']
const API_TYPE = { author: 'AUTHOR', kids: 'KIDS', other: 'OTHER' } as const
const API_PLACE = { store: 'IN_STORE', virtual: 'VIRTUAL' } as const

// ?type=author,kids → ['author','kids']; parametr yoxdursa hamısı seçilmiş sayılır; boşdursa (?type=) heç biri
function parseList<T extends string>(raw: string | null, all: readonly T[]): T[] {
  if (raw === null) return [...all]
  return all.filter((v) => raw.split(',').includes(v))
}

// Filtrlər URL-dədir (link paylaşmaq, yeniləmək və geri düyməsi işləsin deyə). Süzgəcdən keçmiş siyahını server qaytarır.
// allEvents: filtrsiz siyahı (səhifə açılanda bir dəfə gəlir). Filtr yoxdursa ayrıca sorğu atılmır.
export function useEventFilters(allEvents: StoreEvent[]) {
  const [params, setParams] = useSearchParams()

  const whenRaw = params.get('when') as EventWhen | null
  const when: EventWhen = whenRaw && WHENS.includes(whenRaw) ? whenRaw : 'all'
  const types = parseList(params.get('type'), ALL_TYPES)
  const places = parseList(params.get('place'), ALL_PLACES)
  const storeId = Number(params.get('store')) > 0 ? Number(params.get('store')) : null
  const sort: EventSort = params.get('sort') === 'store' ? 'store' : 'date'

  const typesKey = types.join(',')
  const placesKey = places.join(',')
  const nothingSelected = types.length === 0 || places.length === 0
  const isDefault = when === 'all' && types.length === ALL_TYPES.length && places.length === ALL_PLACES.length && storeId === null && sort === 'date'

  const [fetched, setFetched] = useState<StoreEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (isDefault || nothingSelected) { setLoading(false); setError(false); return }
    const ctrl = new AbortController()
    setLoading(true)
    setError(false)
    fetchEvents(
      {
        ...dateRange(when),
        types: types.length < ALL_TYPES.length ? types.map((t) => API_TYPE[t]) : undefined,
        places: places.length < ALL_PLACES.length ? places.map((p) => API_PLACE[p]) : undefined,
        storeId,
        sort,
      },
      ctrl.signal,
    )
      .then((items) => { setFetched(items); setLoading(false) })
      .catch((err) => {
        if (ctrl.signal.aborted) return
        console.error(err)
        setError(true)
        setLoading(false)
      })
    return () => ctrl.abort()
    // types/places massiv olduğu üçün dəyişmə string açarla izlənir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDefault, nothingSelected, when, typesKey, placesKey, storeId, sort])

  // replace: hər klik brauzer tarixçəsini doldurmasın
  const patch = useCallback((updates: Record<string, string | null>) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(updates)) {
        if (value === null) next.delete(key)
        else next.set(key, value)
      }
      return next
    }, { replace: true })
  }, [setParams])

  const toggle = <T extends string>(list: T[], all: readonly T[], item: T) => {
    const next = list.includes(item) ? list.filter((v) => v !== item) : all.filter((v) => v === item || list.includes(v))
    return next.length === all.length ? null : next.join(',')
  }

  const actions: EventFilterActions = {
    setWhen: (v) => patch({ when: v === 'all' ? null : v }),
    toggleType: (v) => patch({ type: toggle(types, ALL_TYPES, v) }),
    togglePlace: (v) => patch({ place: toggle(places, ALL_PLACES, v) }),
    setStoreId: (id) => patch({ store: id === null ? null : String(id) }),
    setSort: (v) => patch({ sort: v === 'date' ? null : v }),
    reset: () => patch({ when: null, type: null, place: null, store: null, sort: null }),
  }

  const filters: EventFilters = { when, types, places, storeId, sort }
  const events = isDefault ? allEvents : nothingSelected ? [] : fetched

  return { filters, actions, events, loading, error }
}
