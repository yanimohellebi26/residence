import { Component, type ReactNode } from 'react';
import { clearDemo } from '../data/visitorStore';

/** Dernier recours : une erreur d'affichage laisse de quoi repartir au lieu d'une page vide. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="waiting" role="alert">
        <h1>L’application s’est arrêtée</h1>
        <p>Une erreur a empêché l’affichage. Recharger la page suffit le plus souvent.</p>
        <p className="pair">
          <button type="button" className="button button-main" onClick={() => window.location.reload()}>Recharger</button>
          <button type="button" className="button" onClick={() => { clearDemo(); window.location.assign('/'); }}>Repartir de zéro</button>
        </p>
      </main>
    );
  }
}
