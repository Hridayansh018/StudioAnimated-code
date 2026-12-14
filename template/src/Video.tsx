import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { T } from './theme';
import { Overlay, TransitionLayer } from './chrome';
import { FilmFinish, LookFrame, LookProvider } from './look';
import type { Episode } from './episode';

// Picture only. Audio (VO + SFX + ducked music) is mixed & muxed by tools/mix_audio.py.
export const Video: React.FC<{ ep: Episode }> = ({ ep }) => (
  <LookProvider look={ep.look}>
    <AbsoluteFill style={{ background: '#0a0b0d' }}>
      <LookFrame>
        {ep.scenes.map(({ s, e, C: Comp }, i) => (
          <Sequence key={i} from={T(s)} durationInFrames={T(e) - T(s)}>
            <Comp t0={s} dur={T(e) - T(s)} />
          </Sequence>
        ))}
        {/* Whip / dip / flash / shatter transitions hiding the hard cuts between scenes */}
        <TransitionLayer transitions={ep.transitions} scenes={ep.scenes} />
      </LookFrame>
      <FilmFinish />
      {/* Lower-thirds, chapter tags & vignette stay crisp above the finish */}
      <Overlay caps={ep.caps} tags={ep.tags} />
    </AbsoluteFill>
  </LookProvider>
);
