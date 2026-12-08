import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Last-resort shield. If a render throws, the cartographer is offered a warm,
 * reassuring note and a way back to the studio — never a cold stack trace.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-shell flex items-center justify-center p-6 text-ink z-[99999]">
          <div className="cm-card max-w-md w-full p-6 flex flex-col items-center text-center shadow-float">
            <div className="w-12 h-12 rounded-full bg-[var(--brass-wash)] border border-[rgba(217,167,87,0.4)] flex items-center justify-center text-brass mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-display font-semibold text-ink mb-1.5">
              A quill snapped mid-line
            </h2>
            <p className="text-xs text-ink-mute mb-4 leading-relaxed">
              Something went sideways in the workspace — but your maps and stamps are safely
              kept in this browser. Nothing has been lost.
            </p>
            {this.state.error && (
              <div className="w-full text-left bg-well rounded-lg p-2.5 text-[11px] cm-num text-danger max-h-24 overflow-y-auto mb-4 border border-[rgba(210,112,94,0.35)]">
                {this.state.error.message}
              </div>
            )}
            <button onClick={this.handleReload} className="cm-btn cm-btn-brass px-5 py-2.5">
              <RotateCcw className="w-4 h-4" />
              <span>Return to the Studio</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
