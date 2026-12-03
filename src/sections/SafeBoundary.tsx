import { Component, type ReactNode } from 'react'

// 3D처럼 기기에 따라 실패할 수 있는 부분을 감쌈. 안에서 오류가 나도 사이트 전체가 꺼지지 않고 fallback만 보임
export default class SafeBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: unknown) { console.warn('3D를 켜지 못해 대체 화면을 보여요:', e) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
