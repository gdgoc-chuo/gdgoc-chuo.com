"use strict";

// ホームの新着記事と、記事の下のおすすめ記事。
// ブログ一覧（/blog/）の内容から作るので、記事を追加するときに触る必要はない。
// latest: 新しい順に3件 / related: 今の記事と同じジャンル・近い記事を優先して3件
showPosts(document.querySelector("[data-posts]"));

async function showPosts(section) {
	const response = await fetch("/blog/");
	if (!response.ok) {
		return;
	}
	const page = new DOMParser().parseFromString(await response.text(), "text/html");
	const related = section.dataset.posts === "related";
	const all = [...page.querySelectorAll(".entry")];
	const entries = related ? sortByRelevance(all) : all;

	const list = document.createElement("ul");
	list.append(...entries.slice(0, 3).map((entry) => document.importNode(entry, true)));
	section.classList.add("waiting");
	section.querySelector(".posts-heading").after(list);

	new IntersectionObserver(
		(changes, observer) => {
			if (changes.some((change) => change.isIntersecting)) {
				section.classList.add("shown");
				section.classList.remove("waiting");
				observer.disconnect();
			}
		},
		{ threshold: 0.2 },
	).observe(section);
}

function sortByRelevance(entries) {
	const number = (path) => path.match(/^\/blog\/(\d+)/)?.[1];
	const current = entries.findIndex(
		(entry) =>
			number(entry.querySelector(".entry-title a").getAttribute("href")) ===
			number(location.pathname),
	);
	if (current === -1) {
		return entries;
	}
	const category = (entry) => entry.querySelector(".entry-meta").textContent.split("/").pop().trim();
	const score = (index) =>
		(category(entries[index]) === category(entries[current]) ? 0 : entries.length) +
		Math.abs(index - current);
	return entries
		.map((entry, index) => ({ entry, index }))
		.filter(({ index }) => index !== current)
		.sort((a, b) => score(a.index) - score(b.index))
		.map(({ entry }) => entry);
}
