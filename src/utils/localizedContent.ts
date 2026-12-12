export type ContentLanguage = 'zh-CN' | 'en';

interface LocalizedEntryShape {
	id: string;
	data: {
		language: ContentLanguage;
		translationKey?: string;
		pubDate: Date;
	};
}

export interface LocalizedEntryGroup<T extends LocalizedEntryShape> {
	key: string;
	entries: T[];
	fallback: T;
}

export function groupLocalizedEntries<T extends LocalizedEntryShape>(entries: readonly T[]) {
	const groups = new Map<string, T[]>();

	for (const entry of entries) {
		const key = entry.data.translationKey
			? `translation:${entry.data.translationKey}`
			: `entry:${entry.id}`;
		const group = groups.get(key) ?? [];

		if (group.some((candidate) => candidate.data.language === entry.data.language)) {
			throw new Error(
				`Duplicate ${entry.data.language} content for translationKey "${entry.data.translationKey}". ` +
				`Each translationKey may have at most one entry per language.`,
			);
		}

		group.push(entry);
		groups.set(key, group);
	}

	return [...groups.entries()].map(([key, groupedEntries]): LocalizedEntryGroup<T> => ({
		key,
		entries: groupedEntries,
		fallback: groupedEntries.find((entry) => entry.data.language === 'zh-CN') ?? groupedEntries[0],
	}));
}

export function selectLocalizedEntry<T extends LocalizedEntryShape>(
	group: LocalizedEntryGroup<T>,
	language: ContentLanguage,
) {
	return group.entries.find((entry) => entry.data.language === language) ?? group.fallback;
}

// Groups are in reading order. Resolve each neighbor once per translation.
export function articlePaths<T extends LocalizedEntryShape>(groups: LocalizedEntryGroup<T>[]) {
	return groups.flatMap(({ entries }, index) => {
		const previous = groups[index - 1];
		const next = groups[index + 1];
		return entries.map(entry => ({
			params: { id: entry.id },
			props: {
				entry,
				alternate: entries.find(other => other.id !== entry.id),
				previous: previous && selectLocalizedEntry(previous, entry.data.language),
				next: next && selectLocalizedEntry(next, entry.data.language),
			},
		}));
	});
}
