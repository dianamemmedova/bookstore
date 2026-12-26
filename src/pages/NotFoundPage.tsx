import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-4xl font-bold text-slate-700">404</p>
      <h1 className="mt-2 text-lg font-semibold text-slate-800">Səhifə tapılmadı</h1>
      <p className="mt-1 text-sm text-slate-500">
        Axtardığınız səhifə mövcud deyil və ya ünvan səhv yazılıb.
      </p>
      <Link
        to="/"
        className="mt-5 rounded bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-800"
      >
        Ana səhifəyə qayıt
      </Link>
    </div>
  )
}

export default NotFoundPage