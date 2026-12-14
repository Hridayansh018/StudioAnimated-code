import { makeCues, makeVoice } from '../../kit';
import cueData from './cues.json';
import rms from './rms.json';
import { CAPS } from './data';

export const { cueFrame } = makeCues(cueData as { cues: { id: string; t: number }[] });
export const { voiceLevel, isSpeaking, voiceMouth } = makeVoice(rms as number[], CAPS);
