import { Component, type ReactNode } from 'react';
import { isStaleChunkError, reloadOnce } from '../staleChunk';

interface State {
  hasError: boolean;
  /** El error es de una versión anterior del sitio: se recarga solo y no hace falta mostrar nada. */
  reloading: boolean;
}

/** Error recuperable: mensaje humano y salida clara, sin mostrar errores técnicos crudos. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { hasError: false, reloading: false };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, reloading: isStaleChunkError(error) };
  }

  // Sin logging remoto: no se envían errores ni datos fuera del dispositivo (04 §9).
  override componentDidCatch(error: unknown) {
    if (isStaleChunkError(error) && !reloadOnce()) this.setState({ reloading: false });
  }

  override render() {
    if (!this.state.hasError) return this.props.children;
    if (this.state.reloading) return null;
    return (
      <main className="container main error-page">
        <h1>Uy, algo se rompió</h1>
        <p>No es culpa tuya. Recargá la página: lo que guardaste sigue ahí.</p>
        <p>
          <button type="button" className="btn btn--primary" onClick={() => window.location.assign('/')}>
            Volver al inicio
          </button>
        </p>
      </main>
    );
  }
}
