import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import NotFoundPage from './NotFoundPage'

const API_URL = 'http://localhost:3000'

type Result = {
  id?: string
  status: 'ok' | 'notFound' | 'error'
  name?: string
}

function StoreDetailPage() {
  const { id } = useParams()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const res = await fetch(`${API_URL}/stores/${id}`)

        if (res.status === 400 || res.status === 404) {
          if (!ignore) setResult({ id, status: 'notFound' })
          return
        }
        if (!res.ok) throw new Error('Server xətası')

        const body = await res.json()
        if (!ignore) setResult({ id, status: 'ok', name: (body.data ?? body).name })
      } catch {
        if (!ignore) setResult({ id, status: 'error' })
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [id])

  if (!result || result.id !== id) {
    return <p className="px-4 py-20 text-center text-sm text-slate-500">Yüklənir...</p>
  }

  if (result.status === 'notFound') return <NotFoundPage />

  if (result.status === 'error') {
    return (
      <p className="px-4 py-20 text-center text-sm text-red-600">
        Xəta baş verdi, bir az sonra yenidən yoxlayın.
      </p>
    )
  }

  return (
    <h1 className="px-4 py-20 text-center text-lg font-semibold text-slate-800">
      {result.name}
    </h1>
  )
}

export default StoreDetailPage