import { Component } from 'react'
import type { ReactNode } from 'react'

interface ContentErrorBoundaryProps {
  children: ReactNode
  fallback: ReactNode
}

export default class ContentErrorBoundary extends Component<
  ContentErrorBoundaryProps,
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
