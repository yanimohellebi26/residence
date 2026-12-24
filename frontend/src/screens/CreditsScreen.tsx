import { PageTitle } from '../components/PageTitle';
import { LIBRARY, Photo } from '../components/Photo';

export function CreditsScreen() {
  return (
    <>
      <PageTitle title="Crédits des photos" note="Les photos ont été recadrées et réduites." />
      <ul className="credits">
        {Object.entries(LIBRARY).map(([name, photo]) => (
          <li key={name}>
            <Photo name={name} sizes="6rem" />
            <p>
              <strong>{photo.title}</strong>
              <span>{photo.author}{photo.generated && ' (image générée)'}</span>
              <span className="muted">
                {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license}
                {photo.source && <>, <a href={photo.source}>source</a></>}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
