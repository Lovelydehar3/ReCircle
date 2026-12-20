export const EASE_OUT = [0.16, 1, 0.3, 1];

// Shared entrance for cards and list rows: fade + rise as they scroll in.
export const cardReveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.08 },
};

export function cardRevealTransition(index = 0) {
  return {
    duration: 0.45,
    ease: EASE_OUT,
    delay: Math.min(Math.max(index, 0) * 0.05, 0.25),
  };
}

// Page-level reveal for auth panels.
export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: EASE_OUT },
};
