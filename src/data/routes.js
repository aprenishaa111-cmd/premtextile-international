export const ROUTES = {
  home: '/',
  about: '/about',
  products: '/products',
  infrastructure: '/infrastructure',
  clientele: '/clientele',
  csr: '/csr',
  careers: '/careers',
  contact: '/contact',
  certifications: '/certifications',
  sustainability: '/sustainability',
};

export const routePath = (destination) => {
  if (destination.startsWith('/')) return destination;
  return ROUTES[destination] || (destination.startsWith('products/') ? '/' + destination : '/');
};

export function currentRoute() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path.startsWith('/products/')) return { id: 'products', category: path.slice(10), path };
  const id = Object.keys(ROUTES).find((key) => ROUTES[key] === path);
  return { id: id || 'not-found', path };
}
