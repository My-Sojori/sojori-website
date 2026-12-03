'use client';

import { useRef, useState } from 'react';

/**
 * Premier écran : on arrive sur la photo ; le film (sans son) ne démarre que si le visiteur le demande, par le bouton
 * posé sur la photo ou celui du dessous. À la fin ou à l'arrêt, la photo revient (`load()` réaffiche l'affiche).
 * `muted` est posé sur l'élément avant `play()` (React ne rend pas l'attribut `muted` dans le HTML).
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

  return (
    <div>
      <div className="hero-photo">
        <video
          ref={ref}
          muted
          playsInline
          preload="none"
          poster="/site/accueil-concierge.jpg"
          aria-label={aria}
          onPlaying={() => setEnLecture(true)}
          onPause={() => setEnLecture(false)}
          onEnded={arret}
          onError={() => setIndisponible(true)}
        >
          <source src="/site/film-arrivee-atlass-v11.mp4" type="video/mp4" />
        </video>
        {enLecture || indisponible ? null : (
          <button type="button" className="vplay" onClick={lecture} aria-label={lire}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
          </button>
        )}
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
