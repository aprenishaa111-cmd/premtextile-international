import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function useScrollReveal(routePath) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      document.querySelectorAll('main > :not(.hero) :is(.source-header h1, .editorial-page__title, .csr-spread__title)').forEach((heading) => {
        gsap.fromTo(heading, { clipPath: 'inset(85% 0 -15% 0)', y: 6 }, {
          clipPath: 'inset(-15% 0 -15% 0)', y: 0, duration: .7, ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 90%', once: true }
        });
      });
      document.querySelectorAll('main > :not(.hero) :is(.source-section h2, .source-section h3, .stage__name)').forEach((heading) => {
        gsap.fromTo(heading, { opacity: .65, filter: 'blur(2px)' }, {
          opacity: 1, filter: 'blur(0px)', duration: .5, ease: 'power2.out',
          scrollTrigger: { trigger: heading, start: 'top 90%', once: true }
        });
      });
      document.querySelectorAll([
        '.reveal-on-scroll',
        'main > :not(.hero) :is(.about__reach-intro, .products__head, .infra__head, .contact__intro, .sustain__head, .certs__head)',
      ].join(',')).forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top <= window.innerHeight * .92 && rect.bottom >= 0) {
          element.classList.add('is-revealed');
          return;
        }
        gsap.fromTo(element, { opacity: 0, y: 22 }, {
          opacity: 1, y: 0, duration: .58, ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          onStart: () => element.classList.add('is-revealed'),
        });
      });
    });
    const images = [...document.querySelectorAll('.image-enter')];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    images.forEach((image) => {
      const rect = image.getBoundingClientRect();
      if (rect.top > window.innerHeight) {
        image.classList.add('is-pending');
        observer.observe(image);
      }
    });
    return () => {
      context.revert();
      observer.disconnect();
      images.forEach((image) => image.classList.remove('is-pending'));
    };
  }, [routePath]);
}
