import { Link } from 'react-router-dom'
import { ROUTES } from '../app/routes'

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <p className="eyebrow">404 · PAGE NOT FOUND</p>
      <h1>We couldn't find that page</h1>
      <p>The address may be outdated or the page may have moved.</p>
      <Link to={ROUTES.signIn} className="primary">Return to sign in</Link>
    </main>
  )
}
