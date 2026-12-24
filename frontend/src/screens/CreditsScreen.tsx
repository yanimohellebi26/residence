import { PageTitle } from '../components/PageTitle';
import { LIBRARY, Photo } from '../components/Photo';
import { Back } from '../components/Split';

/** `outside` : ouvert depuis la page d'entrée, sans le menu de l'application. */
export function CreditsScreen({ outside }: { outside?: boolean }) {
  const content = (
    <>
      {outside && <Back to="/">Retour</Back>}
      <PageTitle title="Crédits des photos" note="Les photos ont été recadrées et réduites. La police est Wix Madefor Text (SIL Open Font License)." />
      <ul className="credits">
        {Object.entries(LIBRARY).map(([name, photo]) => (
          <li key={name}>
            <Photo name={name} sizes="7rem" />
            <p>
              <strong>{photo.title}</strong>
              <span>{photo.author}</span>
              <span className="muted">
                {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license}
                {photo.source && <>, <a href={photo.source} aria-label={`Source de « ${photo.title} »`}>source</a></>}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
  return outside ? <main className="alone">{content}</main> : content;
}
