import { gsap } from '../../animation/registerPlugins.ts';
import { scrubTrigger } from '../../animation/scrub.ts';
import type { MotionEnv } from '../../hooks/useSceneTimeline.ts';

const FROM = {
  jason: 'inset(0% 100% 0% 0%)',
  lucia: 'inset(0% 0% 0% 100%)',
} as const;
const OPEN = 'inset(0% 0% 0% 0%)';

/**
 * Desktop: one scrubbed timeline over the pin. Mobile: each figure reveals as it scrolls in.
 * Nothing on screens too short to pin.
 */
export function buildProtagonistsScrub(wrapper: HTMLElement, env: MotionEnv): void {
  if (!env.canPin) return;
  const portrait = (id: keyof typeof FROM) =>
    wrapper.querySelectorAll(`.character--${id} .character__portrait`);

  if (!env.isDesktop) {
    for (const id of ['jason', 'lucia'] as const) {
      gsap.fromTo(
        portrait(id),
        { clipPath: FROM[id] },
        {
          clipPath: OPEN,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper.querySelector(`.character--${id}`),
            start: 'top 85%',
            end: 'top 35%',
            scrub: true,
          },
        },
      );
    }
    return;
  }

  gsap
    .timeline({ defaults: { ease: 'none' }, scrollTrigger: scrubTrigger(wrapper, env) })
    .fromTo(portrait('jason'), { clipPath: FROM.jason }, { clipPath: OPEN, duration: 0.4 }, 0)
    .fromTo(portrait('lucia'), { clipPath: FROM.lucia }, { clipPath: OPEN, duration: 0.4 }, 0)
    .fromTo(
      wrapper.querySelectorAll('.character__name'),
      { y: () => window.innerHeight * 0.12 },
      { y: 0, duration: 0.5 },
      0.1,
    )
    .fromTo(
      wrapper.querySelectorAll('.character__bio'),
      { opacity: 0 },
      { opacity: 1, duration: 0.2 },
      0.45,
    )
    .to(
      wrapper.querySelectorAll('.character__portrait'),
      { scale: 0.96, opacity: 0.55, duration: 0.15 },
      0.85,
    );
}
