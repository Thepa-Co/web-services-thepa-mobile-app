import { IonActionSheet, IonIcon } from '@ionic/react';
import { chevronDown, locationSharp } from 'ionicons/icons';
import { useState } from 'react';

import { CITIES, useCity } from '../state/CityContext';

const CityPill: React.FC = () => {
  const { city, setCity } = useCity();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="city-pill" onClick={() => setOpen(true)} aria-label={`Ville : ${city}. Changer`}>
        <IonIcon icon={locationSharp} aria-hidden />
        {city}
        <IonIcon icon={chevronDown} aria-hidden />
      </button>
      <IonActionSheet
        isOpen={open}
        onDidDismiss={() => setOpen(false)}
        header="Choisir une ville"
        buttons={[
          ...CITIES.map((c) => ({
            text: c === city ? `${c}  ✓` : c,
            handler: () => setCity(c),
          })),
          { text: 'Annuler', role: 'cancel' },
        ]}
      />
    </>
  );
};

export default CityPill;
