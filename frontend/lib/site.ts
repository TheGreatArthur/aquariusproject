/**
 * Adresse publique du site (liens absolus du sitemap et des images de partage) et de l'API côté serveur
 */

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5001';

/**
 * Lecture de l'API sur le serveur, gardée une heure. Le cache de Vercel survit aux mises en ligne : l'en-tête, qui
 * entre dans la clé du cache, évite qu'une nouvelle version affiche les données (et les photos retirées) de l'ancienne.
 */
export const fetchApi = (url: string) =>
  fetch(url, { headers: { 'x-site-version': process.env.BUILD_VERSION ?? '' }, next: { revalidate: 3600 } });
