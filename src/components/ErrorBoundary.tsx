'use client';

import { Component, ReactNode } from 'react';

interface Props { children: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    console.error('[ErrorBoundary] Caught:', error);
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: '#1a0a12', color: '#ff6b9d',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: 'monospace', padding: '2rem', textAlign: 'center',
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>💔 Error detectado</h2>
          <pre style={{
            background: 'rgba(255,23,68,0.1)', padding: '1rem',
            borderRadius: '8px', maxWidth: '80vw', overflow: 'auto',
            fontSize: '0.8rem', color: '#ffc1cc', whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}>{this.state.error?.message || 'Error desconocido'}</pre>
          {this.state.error?.stack && (
            <pre style={{
              background: 'rgba(0,0,0,0.3)', padding: '1rem',
              borderRadius: '8px', maxWidth: '80vw', maxHeight: '40vh',
              overflow: 'auto', fontSize: '0.7rem', color: '#999',
              marginTop: '1rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            }}>{this.state.error.stack}</pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}