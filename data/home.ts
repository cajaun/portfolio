export type TextLink = { text: string; href: string };
export type Paragraph = string | readonly (string | TextLink)[];

export const HOME_SECTIONS: {
  about: readonly Paragraph[];
  now: readonly Paragraph[];
} = {
  about: [
    "I am a Software Engineer focused on going from zero-to-one with startups, aligning with my passion for innovation and crafting impactful solutions.",
  ],
  now: [
    "I'm interested in building consumer apps driven by ideas I find fun, curious, or personally meaningful.",
    [
      "Right now I'm building a speech recognition model for Jamaican Patois with ",
      { text: "Justin", href: "https://www.justiin.me" },
      ".",
    ],
    "I also spend some time doing design engineering, focusing on interaction, motion and the small details that make apps feel smooth and enjoyable to use.",
  ],
};
