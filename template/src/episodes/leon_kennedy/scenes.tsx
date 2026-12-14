import type { SceneEntry } from '../../episode';
import { shots } from './direct';
import { S01 } from './shots_s01';
import { S02 } from './shots_s02';
import { S03 } from './shots_s03';
import { S04 } from './shots_s04';
import { S05 } from './shots_s05';
import { S06 } from './shots_s06';
import { S07 } from './shots_s07';
import { S08 } from './shots_s08';
import { S09 } from './shots_s09';
import { S10 } from './shots_s10';

export const ALL_SHOTS = [...S01, ...S02, ...S03, ...S04, ...S05, ...S06, ...S07, ...S08, ...S09, ...S10];
export const SCENES: SceneEntry[] = shots(ALL_SHOTS);
