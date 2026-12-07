// Ancienne adresse (terroir-direct.erroir-irect.workers.dev) : le site s'appelle désormais Providelly.
// Redirection permanente vers la nouvelle adresse, chemin et paramètres conservés.
const CIBLE = "https://providelly.erroir-irect.workers.dev";
export default {
  fetch(request) {
    const u = new URL(request.url);
    return Response.redirect(CIBLE + u.pathname + u.search, 301);
  }
};
