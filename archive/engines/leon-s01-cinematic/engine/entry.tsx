import { resetRenderIds, renderToSvgString, h } from './shims/react';
import { setCurrentFrame } from './shims/remotion';
import { LookProvider } from './src/look';
import { CharacterSheet, ContactSheet } from './src/episodes/leon_kennedy/sheets';
import { S01Preview30s } from './story_s01_30s';
import { BornInLoreSampleSheet } from './borninlore_sample';

function renderComponentSvg(Comp: any, look: 'storybook' | 'anime' = 'storybook', frame = 40): string {
  resetRenderIds();
  setCurrentFrame(frame);
  return renderToSvgString(h(LookProvider, { look }, h(Comp, {})));
}

(window as any).LEON_SHEETS = {
  characterSvg: () => renderComponentSvg(CharacterSheet, 'storybook', 20),
  contactSvg: () => renderComponentSvg(ContactSheet, 'storybook', 40),
  animeCharacterSvg: () => renderComponentSvg(CharacterSheet, 'anime', 20),
  animeContactSvg: () => renderComponentSvg(ContactSheet, 'anime', 40),
  bornInLoreSampleSvg: () => {
    resetRenderIds();
    setCurrentFrame(0);
    return renderToSvgString(h(BornInLoreSampleSheet, {}));
  },
};

(window as any).LEON_S01_FRAME_SVG = (t: number): string => {
  resetRenderIds();
  setCurrentFrame(Math.round(t * 30));
  return renderToSvgString(h(S01Preview30s, { t }));
};
