import type { Page } from '@playwright/test';

export const MEPHISTON_RED = 'citadel-colour/base//mephiston-red';
export const FLAT_RED = 'vallejo/model-color/70-957/flat-red';

/** Saves paints as owned, as an earlier visit would have done. Reloads the page. */
export async function ownPaints(page: Page, ids: string[]) {
	await page.goto('./settings/');
	await page.getByRole('heading', { level: 1 }).waitFor();
	await page.evaluate(
		(ids) =>
			new Promise<void>((resolve, reject) => {
				const request = indexedDB.open('tintea');
				request.onerror = () => reject(new Error('Cannot open the database'));
				request.onsuccess = () => {
					const transaction = request.result.transaction('owned', 'readwrite');
					for (const id of ids) {
						transaction.objectStore('owned').put({ id, addedAt: '2026-01-01T00:00:00.000Z' });
					}
					transaction.oncomplete = () => {
						request.result.close();
						resolve();
					};
				};
			}),
		ids
	);
}
