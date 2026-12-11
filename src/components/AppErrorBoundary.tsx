import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

type AppErrorBoundaryProps = { children: ReactNode }
type AppErrorBoundaryState = { hasError: boolean }

export default class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('The application encountered a rendering error.', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-error-boundary" role="alert">
          <div>
            <p className="eyebrow">APPLICATION ERROR</p>
            <h1>We could not load this page</h1>
            <p>Reload the application to continue. Your saved assessment data is unchanged.</p>
            <button type="button" className="primary" onClick={() => window.location.reload()}>
              Reload application
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
