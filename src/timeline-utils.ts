export type TimelineSort = 'created' | 'modified';

export interface TimelineTimestamps {
	ctime: number;
	mtime: number;
}

export interface TimelineExcerpt {
	content: string;
	truncated: boolean;
}

export function timestampFor(
	item: TimelineTimestamps,
	sortBy: TimelineSort,
): number {
	return sortBy === 'created' ? item.ctime : item.mtime;
}

export function stripFrontmatter(content: string): string {
	const normalized = content.replace(/^\uFEFF/, '');
	if (!normalized.startsWith('---\n') && !normalized.startsWith('---\r\n')) {
		return normalized.trim();
	}

	const end = normalized.match(/\r?\n---\r?\n/);
	if (!end || end.index === undefined) {
		return normalized.trim();
	}

	return normalized.slice(end.index + end[0].length).trim();
}

export interface TimelineTaskCounts {
	total: number;
	done: number;
}

const TASK_LINE = /^[ \t]*[-*+][ \t]+\[([ xX])\][ \t]+/gm;

/**
 * Count `- [ ]` / `- [x]` lines so the card can show an at-a-glance badge even
 * when the todo block falls outside the preview excerpt.
 */
export function countTasks(content: string): TimelineTaskCounts {
	const counts: TimelineTaskCounts = { total: 0, done: 0 };
	for (const match of stripFrontmatter(content).matchAll(TASK_LINE)) {
		counts.total += 1;
		if (match[1]?.toLowerCase() === 'x') {
			counts.done += 1;
		}
	}
	return counts;
}


const BLOCK_SEPARATOR = /\n[ \t]*\n+/;

function closeOpenFence(excerpt: string): string {
	const fenceCount = excerpt.match(/^```/gm)?.length ?? 0;
	return fenceCount % 2 === 1 ? `${excerpt}\n\`\`\`` : excerpt;
}

function cutAtWordBoundary(body: string, limit: number): string {
	const candidate = body.slice(0, limit);
	const lastBreak = Math.max(
		candidate.lastIndexOf('\n'),
		candidate.lastIndexOf(' '),
	);
	const cutAt = lastBreak >= Math.floor(limit * 0.65) ? lastBreak : limit;
	return candidate.slice(0, cutAt).trimEnd();
}

const TABLE_DIVIDER = /^[ \t]*\|?[ \t]*:?-{2,}:?[ \t]*(\|[ \t]*:?-{2,}:?[ \t]*)*\|?[ \t]*$/;

function isTableBlock(block: string): boolean {
	const lines = block.split('\n');
	return (
		lines.length >= 2 &&
		lines[0]?.trimStart().startsWith('|') === true &&
		TABLE_DIVIDER.test(lines[1] ?? '')
	);
}

/** Keep whole rows (and always the header) when a table outgrows the budget. */
function truncateTable(block: string, limit: number): string {
	const lines = block.split('\n');
	const kept: string[] = [];
	let size = 0;
	for (const line of lines) {
		const cost = line.length + 1;
		if (kept.length >= 2 && size + cost > limit) {
			break;
		}
		kept.push(line);
		size += cost;
	}
	return kept.join('\n');
}

function truncateBlock(block: string, limit: number): string {
	return isTableBlock(block)
		? truncateTable(block, limit)
		: cutAtWordBoundary(block, limit);
}

/**
 * Build a preview that keeps whole Markdown blocks (tables, task lists,
 * paragraphs) instead of slicing the raw string. Slicing mid-table is what
 * made a table-heavy note show only a header row, and it also swallowed todo
 * items that sat below the cutoff.
 */
export function createExcerpt(
	content: string,
	limit: number,
): TimelineExcerpt {
	const body = stripFrontmatter(content)
		.replace(/^\s*#\s+.*(?:\r?\n|$)/, '')
		.trimStart();
	if (body.length <= limit) {
		return { content: body, truncated: false };
	}

	const blocks = body
		.split(BLOCK_SEPARATOR)
		.filter((block) => block.trim().length > 0);
	const kept: string[] = [];
	let size = 0;

	for (const block of blocks) {
		const cost = block.length + (kept.length > 0 ? 2 : 0);
		if (kept.length > 0 && size + cost > limit) {
			break;
		}
		kept.push(block);
		size += cost;
		if (size >= limit) {
			break;
		}
	}

	let excerpt = kept.join('\n\n').trimEnd();
	if (excerpt.length > limit) {
		// A single block (usually a wide table) blew past the budget on its own.
		// Keep whole lines so the table header and its rows stay readable.
		excerpt = truncateBlock(excerpt, limit);
	}
	if (!excerpt) {
		excerpt = cutAtWordBoundary(body, limit);
	}

	return { content: `${closeOpenFence(excerpt)}\n\n…`, truncated: true };
}

