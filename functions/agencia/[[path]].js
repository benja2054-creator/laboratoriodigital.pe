// www.laboperu.com/agencia → muestra la landing de Wet Dreams (provisional).
// No es parte del sitio de Laboratorio Digital: reenvía cada pedido a la landing publicada en Cloudflare Workers,
// así cualquier cambio en Wet Dreams se ve aquí sin copiar archivos. Ninguna página de laboperu.com enlaza a /agencia.
// Para quitarlo: borrar la carpeta functions/agencia y publicar.
const ORIGEN = 'https://wet-dreams-landing.benja2054.workers.dev';
const PREFIJO = '/agencia';

export async function onRequest({ request }) {
  const url = new URL(request.url);

  // /agencia → /agencia/ (los enlaces de la landing son relativos y necesitan la barra final)
  if (url.pathname === PREFIJO) {
    url.pathname = PREFIJO + '/';
    return Response.redirect(url.toString(), 301);
  }

  const destino = new URL(url.pathname.slice(PREFIJO.length) || '/', ORIGEN);
  destino.search = url.search;

  const cabeceras = new Headers();
  for (const h of ['accept', 'accept-language', 'user-agent', 'if-none-match', 'if-modified-since']) {
    const v = request.headers.get(h);
    if (v) cabeceras.set(h, v);
  }

  const respuesta = await fetch(destino, { method: request.method, headers: cabeceras, redirect: 'manual' });

  // Si la landing redirige (p. ej. /privacidad/ → /privacidad), mantener el prefijo /agencia.
  const location = respuesta.headers.get('location');
  if (location) {
    const loc = new URL(location, ORIGEN);
    if (loc.origin === ORIGEN) {
      const salida = new Response(respuesta.body, respuesta);
      salida.headers.set('location', PREFIJO + loc.pathname + loc.search);
      return salida;
    }
  }
  return new Response(respuesta.body, respuesta);
}
