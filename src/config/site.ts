/**
 * Single source of truth for site branding, logo assets, tagline font, hero copy, microcopy, and creator details.
 */
export const SITE = {
  name: 'Poke Around',
  tagline: 'Every gadget has a secret. Go find it.',
  pageTitle: 'Poke Around | Every gadget has a secret.',
  taglineFont: {
    family: 'Space Grotesk',
    css: '"Space Grotesk", "Inter", system-ui, sans-serif',
  },
  logo: {
    light: '/assets/poke-around-logo-light.png',
    dark: '/assets/poke-around-logo-dark.png',
    favicon: '/assets/poke-around-favicon.png',
    ogImage: '/assets/aistudio/Poke_Around_logo_1x_582230e1.png',
    alt: 'Poke Around',
  },
  hero: {
    headline: 'Every gadget has a secret. Go find it.',
    subline: 'Nothing stays closed.',
    ctaLabel: 'Start exploring',
    ctaNote: 'No screwdriver needed.',
  },
  copy: {
    sliderClosed: 'Closed',
    sliderOpen: 'Poke it open',
    comingSoon: 'Nothing to poke yet.',
    notFound: 'This part fell off. Take me home.',
    searchPlaceholder: 'Find a part...',
    footerCredit: 'Designed and built by Parth Thanth',
  },
  creator: {
    name: 'Parth Thanth',
    firstName: 'Parth',
    email: 'thanthparth02@gmail.com',
    emailHref: 'mailto:thanthparth02@gmail.com',
    instagramHandle: '@par_th_anth02',
    instagramHref: 'https://www.instagram.com/par_th_anth02',
    linkedinLabel: 'linkedin.com/in/parththanth',
    linkedinHref: 'https://www.linkedin.com/in/parththanth',
  },
  about: {
    headline: 'Got a question or an idea?',
    body: 'Poke Around was built to let you see inside electronic components, one part at a time. If something looks wrong or you want to build with me, say hi.',
    actions: [
      {
        id: 'instagram',
        label: 'DM me on Instagram',
        ariaLabel: 'Send a DM on Instagram',
        href: 'https://www.instagram.com/par_th_anth02',
      },
      {
        id: 'linkedin',
        label: 'Connect on LinkedIn',
        ariaLabel: 'Connect on LinkedIn',
        href: 'https://www.linkedin.com/in/parththanth',
      },
      {
        id: 'email',
        label: 'Email me',
        ariaLabel: 'Send an email',
        href: 'mailto:thanthparth02@gmail.com',
      },
    ],
  },
} as const;
