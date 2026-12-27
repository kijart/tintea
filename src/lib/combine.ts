import type { Hex } from './colour/convert';
import type { Harmony } from './colour/harmony';

/** Path, for `resolve()`, that shows a colour in the Combine tool. */
export function combinePath(hex: Hex, harmony: Harmony = 'complementary') {
	return `combine/?c=${hex.slice(1)}&h=${harmony}` as const;
}
