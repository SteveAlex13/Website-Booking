import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary caught error]:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm p-8 max-w-lg w-full text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7 text-amber-700" />
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-charcoal">
                Terjadi Kendala Memuat Halaman
              </h2>
              <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
                Mohon maaf, modul ini mengalami kendala teknis saat memproses data. Anda dapat mencoba memuat ulang halaman atau kembali ke dashboard.
              </p>
            </div>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="p-3 bg-stone-50 rounded-xl text-left border border-stone-200 text-[11px] font-mono text-rose-600 overflow-auto max-h-32">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-charcoal hover:bg-stone-800 text-ivory text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Muat Ulang Halaman</span>
              </button>
              <a
                href="/admin/dashboard"
                className="inline-flex items-center space-x-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium rounded-xl transition"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Ke Dashboard</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
