import HomeAbout from './HomeAbout.jsx';

export default function About() {
  const aboutRoute = /^\/about\/?$/.test(window.location.pathname);
  return <HomeAbout aboutRoute={aboutRoute} />;
}
