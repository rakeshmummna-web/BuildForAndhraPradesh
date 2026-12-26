/**
 * Everything the organisers might want to change on the day, in one place.
 */
export const LAUNCH_CONFIG = {
  /**
   * Where the ceremony sends the audience once the countdown completes.
   */
  targetUrl: 'https://build-for-andhrapradesh.vercel.app',

  /**
   * Master switch for the launch sound. Set to false if the hall's PA is
   * carrying a live feed and the organisers do not want the laptop adding to it.
   */
  audioEnabled: true,

  /** Seconds counted down after the button is pressed. */
  countdownFrom: 5,

  /** How long the finale headline holds before the page transitions. */
  finaleHoldMs: 2200,

  /** Length of the fade/zoom that covers the navigation. */
  transitionMs: 900,

  branding: {
    titleLine1: '30 days Techno-Intellect Challenge',
    titleConnector1: 'To',
    titleLine2: 'Empower/Innovate/Create',
    titleConnector2: 'For',
    titleLine3: 'Frontier Andhra Pradesh',
    edition: 'Edition 1',
    institution: 'RGUKT – AP · UCIFT',
    universityFull: 'Rajiv Gandhi University of Knowledge Technologies - Andhra Pradesh',
    centre: 'University Centre for Innovation and Frontier Technologies (UCIFT)',
    venue: 'Amaravati Quantum Valley, Medha Towers, Vijayawada',
    subtitle: 'Official Website Launch',
    buttonLabel: 'Launch Website',
    finaleLine: 'LET THE BUILD BEGIN',
  },
} as const;

export type LaunchPhase = 'idle' | 'counting' | 'finale' | 'transitioning';
