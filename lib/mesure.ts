/**
 * Mesure d'audience et publicité (Google, Meta) : rien n'est chargé tant que le visiteur n'a pas accepté (bannière
 * `components/Consentement.tsx`). Les navigateurs automatisés (tests, robots qui se déclarent) ne sont jamais comptés.
 */
export const CLE_CONSENTEMENT = 'sojori.consentement';
export const EVT_CONSENTEMENT = 'sojori:consentement';
export const EVT_OUVRIR_COOKIES = 'sojori:cookies';
export const ROBOTS = 'HeadlessChrome|Googlebot|bingbot|crawler|spider|Lighthouse|PTST';
const GA = 'G-KCVTT735EZ';
const PIXEL = '1039671441788657';

/** Script posé dans `<head>`. Après accord, les scripts partent quand le navigateur est au repos, ou dès que le visiteur agit. */
export const SCRIPT_MESURE = `(function(w,d){var prevu=false,parti=false,evs=['scroll','touchstart','pointerdown','keydown'];
if(w.navigator.webdriver===true||/${ROBOTS}/i.test(w.navigator.userAgent))return;
var add=function(u){var s=d.createElement('script');s.src=u;s.async=true;(d.head||d.documentElement).appendChild(s)};
var go=function(){if(parti)return;parti=true;evs.forEach(function(e){w.removeEventListener(e,go,true)});add('https://connect.facebook.net/en_US/fbevents.js');add('https://www.googletagmanager.com/gtag/js?id=${GA}')};
var prevoir=function(){if(prevu)return;prevu=true;
!function(f,n){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[]}(w);
w.fbq('init','${PIXEL}');w.fbq('track','PageView');w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer.push(arguments)};w.gtag('js',new Date());w.gtag('config','${GA}');
evs.forEach(function(e){w.addEventListener(e,go,{capture:true,passive:true})});
var idle=function(){(w.requestIdleCallback||function(c){setTimeout(c,300)})(go,{timeout:3000})};d.readyState==='complete'?idle():w.addEventListener('load',idle)};
try{if(w.localStorage.getItem('${CLE_CONSENTEMENT}')==='oui')prevoir()}catch(e){}
w.addEventListener('${EVT_CONSENTEMENT}',function(e){if(e.detail==='oui'){prevoir();go()}})})(window,document);`;
