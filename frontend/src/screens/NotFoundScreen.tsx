import { PageTitle } from '../components/PageTitle';
import { linkTo } from '../utils/router';

export function NotFoundScreen() {
  return (
    <>
      <PageTitle title="Page introuvable" note="Cette adresse ne mène à rien dans l’application." />
      <a className="button" {...linkTo('/')}>Revenir à l’accueil</a>
    </>
  );
}
