export default function LogoTransition({ phase }) {
  if (!phase) return null;
  return (
    <div className={`link-reveal link-reveal--${phase}`} aria-hidden="true">
      <div className="link-reveal__frame">
        <img className="link-reveal__image link-reveal__image--left" src="/images/site/hero.jpg" alt="" />
        <img className="link-reveal__image link-reveal__image--right" src="/images/site/hero.jpg" alt="" />
      </div>
      <img className="link-reveal__logo" src="/prem_logo_sharp_white.png" alt="" width="832" height="296" />
    </div>
  );
}
