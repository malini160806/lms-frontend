import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Route error boundary caught:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="error-state">
        <AlertTriangle size={28} strokeWidth={1.75} />
        <h2 className="heading-sm">Something went wrong</h2>
        <p className="text-secondary">This section hit an unexpected error. Try reloading the page.</p>
        <Button onClick={() => this.setState({ hasError: false })}>Try again</Button>
      </div>
    )
  }
}
