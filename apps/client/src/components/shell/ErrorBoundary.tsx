import React from 'react';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="page-container" role="alert" aria-live="assertive">
          <div className="surface-panel">
            <p className="eyebrow">Recovery Fallback</p>
            <h1 className="section-heading">
              {this.props.fallbackTitle ?? 'This interactive view encountered an issue.'}
            </h1>
            <p className="lead-copy">{this.state.errorMessage}</p>
            <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.header}</p>
            <div style={{ marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn-primary" onClick={this.handleReset}>
                Retry View
              </button>
              <a href="#/catalog" className="btn-secondary">
                Browse Text Catalog
              </a>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
