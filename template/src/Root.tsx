import React from 'react';
import { Composition, Folder } from 'remotion';
import { Video } from './Video';
import { FilmFinish, LookFrame, LookProvider } from './look';
import { AbsoluteFill } from 'remotion';
import { FPS, T } from './theme';
import { ACTIVE, EPISODES } from './episodes';
import type { Episode } from './episode';
import { CWI_COMPOSITIONS } from './series/crazy_what_if/demo';
import { LAB_COMPOSITIONS } from './lab/compare_kratos';

const withLook = (ep: Episode, C: React.FC): React.FC => () => (
  <LookProvider look={ep.look}>
    <C />
  </LookProvider>
);

// Episodes hold React components, which cannot travel through Remotion's JSON input props,
// so each episode gets its own closed-over Video component (cached so identity is stable).
const storyCache = new Map<string, React.FC>();
const storyOf = (ep: Episode): React.FC => {
  if (!storyCache.has(ep.id)) storyCache.set(ep.id, () => <Video ep={ep} />);
  return storyCache.get(ep.id) as React.FC;
};

// Extras (demos, previews) get the full episode finish: grade + bloom + tint/vignette/grain/dust.
const withFinish = (ep: Episode, C: React.FC): React.FC => () => (
  <LookProvider look={ep.look}>
    <AbsoluteFill>
      <LookFrame>
        <C />
      </LookFrame>
      <FilmFinish />
    </AbsoluteFill>
  </LookProvider>
);

const register = (ep: Episode, prefix: string) => (
  <>
    <Composition
      id={`${prefix}Story${prefix ? '' : 'Video'}`}
      component={storyOf(ep)}
      durationInFrames={Math.max(1, T(ep.total))}
      fps={FPS}
      width={ep.width}
      height={ep.height}
    />
    <Composition id={`${prefix}CharacterSheet`} component={withLook(ep, ep.CharacterSheet)} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id={`${prefix}ContactSheet`} component={withLook(ep, ep.ContactSheet)} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    {(ep.extras ?? []).map((x) => (
      <Composition
        key={x.id}
        id={`${prefix}${x.id}`}
        component={withFinish(ep, x.component)}
        durationInFrames={x.frames}
        fps={FPS}
        width={x.width}
        height={x.height}
      />
    ))}
  </>
);

// `StoryVideo`, `CharacterSheet`, `ContactSheet` (+ extras) = the ACTIVE episode (src/episodes/index.ts).
// Every episode is also available as `<episode-id>-Story`, `<episode-id>-CharacterSheet`, …
export const Root: React.FC = () => (
  <>
    {register(ACTIVE, '')}
    {EPISODES.map((ep) => (
      <Folder key={ep.id} name={ep.id.replace(/_/g, '-')}>
        {register(ep, `${ep.id.replace(/_/g, '-')}-`)}
      </Folder>
    ))}
    {/* Series-only previews (projects/crazy-what-if): overlay motion-graphics demo + contact sheet */}
    {/* LAB: experimental A/B candidates — nothing here ships until approved */}
    <Folder name="lab">
      {LAB_COMPOSITIONS.map((c) => (
        <Composition key={c.id} id={c.id} component={c.component} durationInFrames={c.frames} fps={FPS} width={c.width} height={c.height} />
      ))}
    </Folder>
    <Folder name="crazy-what-if">
      {CWI_COMPOSITIONS.map((c) => (
        <Composition key={c.id} id={c.id} component={c.component} durationInFrames={c.frames} fps={FPS} width={c.width} height={c.height} />
      ))}
    </Folder>
  </>
);
