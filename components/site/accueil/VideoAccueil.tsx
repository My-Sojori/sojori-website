'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Vidéo du premier écran : muette, elle démarre seule (sauf si le visiteur demande moins d'animations) ;
 * à la fin ou à l'arrêt, la photo d'accueil revient (`load()` réaffiche l'affiche).
 * `muted` est posé sur l'élément avant `play()` : Safari refuse la lecture automatique sinon
 * (React ne rend pas l'attribut `muted` dans le HTML).
 */
export function VideoAccueil({ aria, legende, lire, arreter }: { aria: string; legende: string; lire: string; arreter: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [enLecture, setEnLecture] = useState(false);
  const [indisponible, setIndisponible] = useState(false);

  const lecture = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => setEnLecture(false));
  };
  const arret = () => {
    const v = ref.current;
    if (!v) return;
    v.pause();
    v.load();
    setEnLecture(false);
  };

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    lecture();
  }, []);

  return (
    <div>
      <div className="hero-photo">
        <video
          ref={ref}
          muted
          playsInline
          preload="metadata"
          poster="/site/accueil-concierge.jpg"
          aria-label={aria}
          onPlaying={() => setEnLecture(true)}
          onPause={() => setEnLecture(false)}
          onEnded={arret}
          onError={() => setIndisponible(true)}
        >
          <source src="/site/film-experience-client.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="vrow">
        <p className="vcap">{legende}</p>
        {indisponible ? null : (
          <button type="button" className="vbtn" onClick={() => (enLecture ? arret() : lecture())}>
            {enLecture ? arreter : lire}
          </button>
        )}
      </div>
    </div>
  );
}
