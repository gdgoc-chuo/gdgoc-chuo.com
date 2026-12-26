"use strict";

// 記事の情報はすべて一覧の HTML から読み取る。記事を追加するときに触る必要はない。
const entries = [...document.querySelectorAll("#posts .entry")].map((element) => {
	const link = element.querySelector(".entry-title a");
	return {
		element,
		link,
		category: element.querySelector(".entry-meta").textContent.split("/").pop().trim(),
		description: element.querySelector(".entry-description").textContent,
		image: element.querySelector(".entry-image img"),
	};
});
const preview = document.getElementById("preview");
const filters = document.getElementById("filters");
let selected;
let typingTimer;
let shuffleTimer;
const posts = document.getElementById("posts");
const randomButton = document.getElementById("random");
let spinning = false;

createFilters();
addRandomEntry();
preview.hidden = false;
randomButton.hidden = false;
randomButton.addEventListener("click", spin);
preview.addEventListener("click", () => selected.link.click());
for (const entry of entries) {
	entry.element.addEventListener("pointerenter", () => !spinning && select(entry));
	entry.link.addEventListener("focus", () => !spinning && select(entry));
}
select(entries[0]);

document.addEventListener("keydown", (event) => {
	if (event.ctrlKey || event.metaKey || event.altKey || spinning) {
		return;
	}
	const visible = visibleEntries();
	const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
	const filterStep = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
	if (step) {
		const next = (visible.indexOf(selected) + step + visible.length) % visible.length;
		visible[next].link.focus();
		event.preventDefault();
	} else if (filterStep) {
		const buttons = [...filters.children];
		const current = buttons.findIndex((button) => button.ariaPressed === "true");
		buttons[(current + filterStep + buttons.length) % buttons.length].click();
		event.preventDefault();
	} else if (event.key === "Enter" && document.activeElement === document.body) {
		selected.link.click();
	} else if (event.key.toLowerCase() === "r") {
		spin();
	}
});

function visibleEntries() {
	return entries.filter(({ element }) => !element.hidden);
}

// 一覧のいちばん下に「ランダム」を足す。記事と同じように選べて、押すと回り始める
function addRandomEntry() {
	const element = document.createElement("li");
	element.className = "entry random-entry";
	const meta = document.createElement("p");
	meta.className = "entry-meta";
	meta.textContent = "? ? ?";
	const title = document.createElement("h2");
	title.className = "entry-title";
	const button = document.createElement("button");
	button.type = "button";
	button.textContent = "ランダム";
	button.addEventListener("click", spin);
	title.append(button);
	element.append(meta, title);
	posts.append(element);
	entries.push({
		element,
		link: button,
		random: true,
		description: "どの記事が出るかはお楽しみ。クリックか Enter でスタート！",
		image: entries.find(({ image }) => image).image,
	});
}

function select(entry) {
	if (selected === entry) {
		return;
	}
	selected?.element.classList.remove("selected");
	selected = entry;
	entry.element.classList.add("selected");

	const image = document.createElement("div");
	image.className = entry.image ? "entry-image" : "entry-image empty";
	if (entry.image) {
		const copy = entry.image.cloneNode();
		copy.loading = "eager";
		image.append(copy);
	}
	clearInterval(shuffleTimer);
	if (entry.random) {
		const images = entries.filter((other) => !other.random && other.image).map((other) => other.image.src);
		let i = 0;
		shuffleTimer = setInterval(() => {
			image.firstChild.src = images[++i % images.length];
		}, 150);
	}
	const message = document.createElement("div");
	message.id = "message";
	const meta = entry.element.querySelector(".entry-meta").cloneNode(true);
	const title = document.createElement("h2");
	title.textContent = entry.link.textContent;
	const text = document.createElement("p");
	message.append(meta, title, text);
	preview.replaceChildren(image, message);

	// 説明を1文字ずつ表示
	clearInterval(typingTimer);
	let length = 0;
	typingTimer = setInterval(() => {
		length++;
		text.textContent = entry.description.slice(0, length);
		if (length >= entry.description.length) {
			clearInterval(typingTimer);
		}
	}, 25);
}

function createFilters() {
	const categories = ["全て", ...new Set(entries.map(({ category }) => category))];
	for (const category of categories) {
		const button = document.createElement("button");
		button.type = "button";
		button.textContent = category;
		button.ariaPressed = String(category === "全て");
		button.addEventListener("click", () => {
			if (spinning) {
				return;
			}
			for (const other of filters.children) {
				other.ariaPressed = String(other === button);
			}
			for (const entry of entries.filter((entry) => !entry.random)) {
				entry.element.hidden = category !== "全て" && entry.category !== category;
			}
			posts.classList.remove("picking");
			select(visibleEntries()[0]);
		});
		filters.append(button);
	}
}

// ルーレットのように回して、だんだん遅くなって止まる
async function spin() {
	const visible = visibleEntries().filter((entry) => !entry.random);
	if (spinning || visible.length < 2) {
		return;
	}
	spinning = true;
	posts.classList.add("picking"); // スマホでも、どの記事を選んでいるか見せる
	const start = visible.indexOf(selected);
	const steps = visible.length * 2 + 1 + Math.floor(Math.random() * (visible.length - 1));
	for (let i = 1; i <= steps; i++) {
		const entry = visible[(start + i) % visible.length];
		select(entry);
		entry.element.scrollIntoView({ block: "nearest" });
		await new Promise((resolve) => setTimeout(resolve, 40 + 250 * (i / steps) ** 3));
	}
	const { element } = selected;
	element.classList.add("landed");
	setTimeout(() => element.classList.remove("landed"), 600);
	spinning = false;
	selected.link.focus({ preventScroll: true });
}
