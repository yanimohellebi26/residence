import { Laundry } from '../components/Laundry';
import { PageTitle } from '../components/PageTitle';
import { Photo } from '../components/Photo';
import { Thread } from '../components/Thread';
import { LAUNDRY } from '../data/channels';

export function LaundryScreen() {
  return (
    <div className="split split-laundry">
      <div className="split-list">
        <PageTitle title="Laverie" />
        <div className="laundry-photo"><Photo name="laverie" described sizes="(min-width: 64rem) 23rem, 100vw" eager /></div>
        <Laundry reporting />
        <p className="muted rule">Il n’y a pas de capteur : l’état des machines est celui que donnent les résidents.</p>
      </div>
      <div className="split-detail">
        <Thread channel={LAUNDRY} name="Messages de la laverie" />
      </div>
    </div>
  );
}
