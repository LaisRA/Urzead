import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isQuotaError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      isQuotaError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const msg = error?.message ?? '';
    return {
      hasError: true,
      isQuotaError: msg.includes('Quota exceeded'),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught an error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f6f9fc] px-4 text-[#0f172a] dark:bg-[#0b1220] dark:text-[#f8fafc]">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-[0_24px_60px_-20px_rgba(27,98,174,0.25)] dark:bg-[#131e33]">
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#fcbb31] text-lg text-[#0f172a]">
              <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-2xl font-semibold">Yoko Apasra Awards 2026</h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
              {this.state.isQuotaError
                ? 'A cota diária gratuita do banco de dados foi atingida. O limite será renovado automaticamente amanhã.'
                : 'Ocorreu um imprevisto ao carregar esta página. Tente recarregar para continuar.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#1b62ae] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#144d8a] dark:bg-[#2575cc] dark:hover:bg-[#1e63b0]"
            >
              <i className="bi bi-arrow-clockwise" aria-hidden="true" />
              <span>Recarregar página</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
