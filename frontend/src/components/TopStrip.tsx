import { useAuth } from '../contexts/AuthContext';
import { useResidence } from '../contexts/ResidenceContext';

/** Bandeau du haut : ce qu'est la visite, comment la recommencer ou la quitter. */
export function TopStrip() {
  const { isVisitor, exitVisitorMode, signOut } = useAuth();
  const { me, resetDemo } = useResidence();

  if (!isVisitor) {
    return (
      <div className="strip" role="region" aria-label="Compte">
        <p>Connecté : {me.name}</p>
        <button type="button" onClick={signOut}>Se déconnecter</button>
      </div>
    );
  }
  return (
    <div className="strip" role="region" aria-label="Mode visiteur">
      <p>Mode visiteur<span className="strip-more"> : les voisins sont inventés, vos essais restent dans cet onglet</span></p>
      <button type="button" onClick={resetDemo}>
        Remettre <span className="strip-more">la démonstration</span> à zéro
      </button>
      <button type="button" onClick={() => exitVisitorMode('login')}>Quitter</button>
    </div>
  );
}
