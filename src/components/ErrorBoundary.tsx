import { Component, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

/** Error recuperable: mensaje humano y salida clara, sin mostrar errores técnicos crudos. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  // Sin componentDidCatch con logging remoto: no se envían errores ni datos fuera del dispositivo (04 §9).

  override render() {
    if (!this.state.hasError) return this.props.children;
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
