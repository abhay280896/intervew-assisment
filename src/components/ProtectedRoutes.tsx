import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../app/routes'
import { getSignedInEmail } from '../services/auth'
import { usePortal } from '../context/usePortal'

export function RequireAuthentication() {
  return getSignedInEmail() ? <Outlet /> : <Navigate to={ROUTES.signIn} replace />
}

export function RequireResult() {
  const { result } = usePortal()
  return result ? <Outlet /> : <Navigate to={ROUTES.assessment} replace />
}
