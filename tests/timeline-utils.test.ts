import assert from 'node:assert/strict';
import test from 'node:test';
import {
	countTasks,
	createExcerpt,
	detectNoteContentFlags,
	extractBody,
	extractOpenTasks,
} from '../src/timeline-utils.ts';

test('keeps a task block that starts below the old 4-line clamp', () => {
	const note = [
		'# 周计划',
		'',
		'这周先把发布流程跑一遍，然后处理分院报告里 avg_value 的对比问题。',
		'',
		'- [ ] 泉州信息工程学院院级重点工作',
		'- [ ] 苏州大学校级重点工作',
		'- [x] 四川中医药高等专科学校指标查询',
	].join('\n');

	const excerpt = createExcerpt(note, 800);
	assert.match(excerpt.content, /- \[ \] 泉州信息工程学院院级重点工作/);
	assert.match(excerpt.content, /- \[ \] 苏州大学校级重点工作/);
	// The leading H1 is already the card title; it should not repeat.
	assert.doesNotMatch(excerpt.content, /^# 周计划/);
});

test('never splits a table in the middle of a row', () => {
	const rows = Array.from(
		{ length: 40 },
		(_, index) => `| 学校 ${index} | 院级 | 已发布 | 已发布 |`,
	);
	const note = [
		'| 学校名称 | 类型 | 重点工作 | 报告下载 |',
		'| --- | --- | --- | --- |',
		...rows,
	].join('\n');

	const excerpt = createExcerpt(note, 300);
	const lines = excerpt.content.split('\n');
	const tableLines = lines.filter((line) => line.startsWith('|'));
	for (const line of tableLines) {
		assert.match(
			line,
			/^\|.*\|$/,
			`truncated mid-row: ${JSON.stringify(line)}`,
		);
	}
	assert.equal(tableLines[0], '| 学校名称 | 类型 | 重点工作 | 报告下载 |');
});

test('still closes an unterminated code fence', () => {
	const note = `intro\n\n\`\`\`sh\n${'echo hello\n'.repeat(80)}`;
	const excerpt = createExcerpt(note, 200);
	const fences = excerpt.content.match(/^```/gm) ?? [];
	assert.equal(fences.length % 2, 0);
});

test('counts open and completed checkboxes', () => {
	const note = [
		'---',
		'tags: [plan]',
		'---',
		'- [ ] one',
		'- [ ] two',
		'- [x] three',
		'  - [X] nested four',
		'- not a task',
	].join('\n');
	assert.deepEqual(countTasks(note), { total: 4, done: 2 });
});

test('reports no tasks for a note without checkboxes', () => {
	assert.deepEqual(countTasks('# note\n\njust prose'), {
		total: 0,
		done: 0,
	});
});

test('extracts open tasks while ignoring completed items and code fences', () => {
	const note = [
		'# Meeting',
		'',
		'```md',
		'- [ ] inside fence should be ignored',
		'```',
		'',
		'- [x] done item',
		'- [ ] first open',
		'- [ ] second open',
		'- [ ] third open',
	].join('\n');

	assert.deepEqual(extractOpenTasks(note, 2), {
		items: ['first open', 'second open'],
		totalOpen: 3,
	});
});

test('detects table and task flags and strips leading H1 in extractBody', () => {
	const note = [
		'---',
		'title: Demo',
		'---',
		'# Heading',
		'',
		'| A | B |',
		'| --- | --- |',
		'| 1 | 2 |',
	].join('\n');

	assert.deepEqual(detectNoteContentFlags(note), {
		hasTable: true,
		hasTasks: false,
	});
	assert.equal(extractBody(note), '| A | B |\n| --- | --- |\n| 1 | 2 |');
});
