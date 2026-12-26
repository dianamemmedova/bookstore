import FilterChip from './FilterChip'
import type { EventFilterActions, EventFilters, EventWhen } from '../../types/store'

interface Props {
  filters: EventFilters
  actions: EventFilterActions
  onReset: () => void
}

const WHEN_OPTIONS: { label: string; value: EventWhen }[] = [
  { label: 'Hamısı', value: 'all' },
  { label: 'Bu gün', value: 'today' },
  { label: 'Bu həftə', value: 'week' },
  { label: 'Bu ay', value: 'month' },
  { label: 'Gələn ay', value: 'next' },
  { label: 'Daha sonra', value: 'later' },
]

export default function EventFilterPanel({ filters, actions, onReset }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-6 p-3 rounded-2xl border border-gray-200 bg-white">

      <div className="flex flex-wrap items-center gap-1.5 border-r border-gray-200 pr-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mr-1">Tarix</span>
        {/* Tarix aralığı tək seçimlidir: server bir from/to aralığı qəbul edir */}
        {WHEN_OPTIONS.map((o) => (
          <FilterChip key={o.value} label={o.label} checked={filters.when === o.value} onChange={() => actions.setWhen(o.value)} />
        ))}
      </div>

      <div className="flex items-center gap-1.5 border-r border-gray-200 pr-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mr-1">Növ</span>
        {([
          { label: 'Müəllif', value: 'author' },
          { label: 'Uşaq', value: 'kids' },
          { label: 'Digər', value: 'other' },
        ] as const).map((o) => (
          <FilterChip key={o.value} label={o.label} checked={filters.types.includes(o.value)} onChange={() => actions.toggleType(o.value)} />
        ))}
      </div>

      <div className="flex items-center gap-1.5 border-r border-gray-200 pr-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mr-1">Yer</span>
        {([
          { label: 'Mağazada', value: 'store' },
          { label: 'Virtual', value: 'virtual' },
        ] as const).map((o) => (
          <FilterChip key={o.value} label={o.label} checked={filters.places.includes(o.value)} onChange={() => actions.togglePlace(o.value)} />
        ))}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <select
          value={filters.sort}
          onChange={(e) => actions.setSort(e.target.value as 'date' | 'store')}
          className="border border-gray-200 text-xs px-3 py-1.5 rounded-lg outline-none bg-white text-gray-700"
        >
          <option value="date">Tarixə görə</option>
          <option value="store">Mağazaya görə</option>
        </select>
        <button onClick={onReset} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
          Sıfırla
        </button>
      </div>

    </div>
  )
}
