// GSAP y ScrollTrigger: entradas, aparición al hacer scroll, flotación y parallax.
import { $, $$ } from './ui.js';

export function initAnimations() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia(); // revierte las animaciones cuando cambian las condiciones
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if ($('.hero')) {
      gsap.timeline({ defaults: { opacity: 0, y: 24, duration: .6, ease: 'power2.out', clearProps: 'opacity,transform' } })
        .from('.hero .eslogan, .hero h1', { stagger: .1 })
        .from('.hero .lead, .hero .fila', { stagger: .12 }, '-=.35')
        .from('.hero__foto > img', { scale: .95 }, '-=.6')
        .from('.flotante', { scale: .85, stagger: .15 }, '-=.2');
    }
    $$('[data-anim]').forEach(el => gsap.from(el, { opacity: 0, y: 30, duration: .6, clearProps: 'opacity,transform', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    $$('[data-escalona]').forEach(g => g.children.length && gsap.from(g.children, { opacity: 0, y: 28, duration: .5, stagger: .08, clearProps: 'opacity,transform', scrollTrigger: { trigger: g, start: 'top 90%', once: true } }));
  });
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 901px)', () => {
    $$('.flotante').forEach((el, i) => gsap.to(el, { y: i % 2 ? 10 : -10, duration: 2.4 + i * .4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.6 }));
    $$('[data-parallax]').forEach(el => gsap.to(el, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, scrub: true, start: 'top 20%', end: 'bottom top' } }));
  });
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
