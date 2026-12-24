// Scroll motion shared by the two GSAP-led pages. Each call belongs inside the page's gsap.context.
import { gsap, ScrollTrigger, SplitText } from './vendor.js';

export function words(q, start, end) {
  const s = SplitText.create(q, { type: 'words', tag: 'span' });
  gsap.fromTo(s.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, duration: 0.4, ease: 'none', scrollTrigger: { trigger: q, start, end, scrub: 0.4 } });
}

export function tryout() {
  const st = { trigger: '.f-try', start: 'top 68%' };
  gsap.from('.f-try h2, .f-try p', { y: 50, autoAlpha: 0, duration: 1.2, ease: 'settle', stagger: 0.1, scrollTrigger: st });
  gsap.from('.f-try .check', { y: 110, rotation: 3, autoAlpha: 0, duration: 1.4, ease: 'settle', delay: 0.15, scrollTrigger: st });
}

export function fields() {
  const T = gsap.timeline({ scrollTrigger: { trigger: '.ind', start: 'top 88%', end: 'top 30%', scrub: 0.6 } });
  T.from('.industries h2', { y: 50, autoAlpha: 0, duration: 0.6, ease: 'power2.out' }, 0).fromTo('.ind article', { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1, stagger: 0.14, ease: 'power3.out' }, 0).from('.ind h3, .ind p', { y: 40, duration: 1, stagger: 0.07, ease: 'power3.out' }, 0.2);
}

export function marquee() {
  const loop = gsap.to('.f-logos ul', { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ trigger: '.f-logos', start: 'top bottom', end: 'bottom top', onToggle: (s) => loop.paused(!s.isActive), onUpdate: (s) => gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 500, 5), duration: 0.3, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.2 }) }) });
}

export function voices() {
  words('#voices > section > div > figure blockquote', 'top 78%', 'bottom 50%');
  gsap.from('#voices div div figure', { y: 50, autoAlpha: 0, duration: 1.2, ease: 'settle', stagger: 0.12, scrollTrigger: { trigger: '#voices div div', start: 'top 82%' } });
}
