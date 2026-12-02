import { Link } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'

export default function NotFoundPage() {
  return (
    <section>
      <h1>404 - Page Not Found</h1>
      <p>Halaman yang kamu cari tidak tersedia.</p>

      <Link to={ROUTES.HOME}>Kembali ke Home</Link>
    </section>
  )
}
