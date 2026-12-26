"use strict";

const artElementId = "art";
const patterns = [runPattern1, runPattern2, runPattern3, runPattern4];
const artColumns = 201; // 200文字 + 改行
let lastPattern;
let frameTimer;

start();
typeTagline();
showProjects();
revealSummaries();

async function start() {
	const response = await fetch("/images/art.txt");
	const art = normalizeArt(await response.text());
	animateField(art);
	// クリック（タップ）すると、もう一度ロゴが出てくる
	document.getElementById("hero").addEventListener("click", (event) => {
		if (!event.target.closest("a")) {
			play(art);
		}
	});
	play(art);

	// 下まで見てから戻ってくると、別のパターンでもう一度再生
	new IntersectionObserver(([change]) => {
		if (change.isIntersecting && document.getElementById("hero").dataset.left) {
			play(art);
		}
		document.getElementById("hero").dataset.left = change.isIntersecting ? "" : "yes";
	}).observe(document.getElementById("hero"));
}

// 前回と違うパターンをランダムに再生。再生中なら、それを止めて最初からやり直す
function play(art) {
	clearTimeout(frameTimer);
	const candidates = patterns.filter((pattern) => pattern !== lastPattern);
	lastPattern = candidates[Math.floor(Math.random() * candidates.length)];
	lastPattern(art);
}

// 背景: 画面いっぱいの文字がゆらめく
function animateField(art) {
	const hero = document.getElementById("hero");
	const area = document.getElementById("art-area");
	const canvas = document.getElementById("field");
	const context = canvas.getContext("2d");
	const shades = "   ..::-=+*";
	const fontSize = 13;
	const cellHeight = 18;
	let cellWidth;
	let columns;
	let rows;
	let faintColor;
	let lastFrame = 0;

	const resize = () => {
		const scale = window.devicePixelRatio || 1;
		canvas.width = hero.clientWidth * scale;
		canvas.height = hero.clientHeight * scale;
		context.scale(scale, scale);
		context.font = `${fontSize}px ${getComputedStyle(document.documentElement).fontFamily}`;
		context.textBaseline = "top";
		cellWidth = context.measureText("0").width;
		columns = Math.ceil(hero.clientWidth / cellWidth);
		rows = Math.ceil(hero.clientHeight / cellHeight);
		faintColor = getComputedStyle(document.documentElement).getPropertyValue("--field-color");
	};
	resize();
	new ResizeObserver(resize).observe(hero);
	matchMedia("(prefers-color-scheme: dark)").addEventListener("change", resize);

	const draw = (now) => {
		requestAnimationFrame(draw);
		if (now - lastFrame < 50 || window.scrollY > hero.offsetTop + hero.clientHeight) {
			return;
		}
		lastFrame = now;
		const time = now / 1000;

		// ロゴの文字がある場所には描かない
		const heroRect = hero.getBoundingClientRect();
		const rect = area.getBoundingClientRect();
		const artRows = Math.ceil(art.length / artColumns);
		const isLogo = (x, y) => {
			const column = Math.floor(((x + heroRect.left - rect.left) / rect.width) * 200);
			const row = Math.floor(((y + heroRect.top - rect.top) / rect.height) * artRows);
			return (
				column >= 0 && column < 200 && row >= 0 && row < artRows && art[row * artColumns + column] !== " "
			);
		};

		context.clearRect(0, 0, hero.clientWidth, hero.clientHeight);
		context.fillStyle = faintColor;
		for (let y = 0; y < rows; y++) {
			let line = "";
			for (let x = 0; x < columns; x++) {
				if (isLogo((x + 0.5) * cellWidth, (y + 0.5) * cellHeight)) {
					line += " ";
					continue;
				}
				const height =
					Math.sin(x * 0.09 + time * 0.8) +
					Math.sin(y * 0.28 - time * 0.6) +
					Math.sin((x + y * 2) * 0.06 + time * 0.4);
				line += shades[Math.floor(((height + 3) / 6.001) * shades.length)];
			}
			context.fillText(line, 0, y * cellHeight);
		}
	};
	requestAnimationFrame(draw);
}

// キャッチコピーを1文字ずつ打っては消す
async function typeTagline() {
	const element = document.getElementById("tagline");
	const phrases = [
		"作ることが好きな学生コミュニティ",
		"テクノロジーの力で、身近な課題を解決する",
		"勉強会も、アプリ開発も、ゲーム作りも",
		"ロゴをクリックしてみてください",
	];
	const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
	for (let i = 0; ; i = (i + 1) % phrases.length) {
		for (let length = 1; length <= phrases[i].length; length++) {
			element.textContent = phrases[i].slice(0, length);
			await pause(80);
		}
		await pause(2500);
		for (let length = phrases[i].length - 1; length >= 0; length--) {
			element.textContent = phrases[i].slice(0, length);
			await pause(25);
		}
		await pause(300);
	}
}

// プロジェクトのページから画像と名前を取ってきて並べる
async function showProjects() {
	const response = await fetch("/projects");
	if (!response.ok) {
		return;
	}
	const page = new DOMParser().parseFromString(await response.text(), "text/html");
	const tiles = [...page.querySelectorAll(".project:not(#random) .project-tile")].map((tile, i) => {
		const link = document.createElement("a");
		link.href = `/projects#${i + 1}`;
		link.append(
			document.importNode(tile.querySelector("img"), true),
			document.importNode(tile.querySelector("span"), true),
		);
		const item = document.createElement("li");
		item.append(link);
		return item;
	});
	document.getElementById("project-tiles").append(...tiles);
}

// スクロールして画面に入ったまとめから順に表示
function revealSummaries() {
	const observer = new IntersectionObserver(
		(changes) => {
			for (const { isIntersecting, target } of changes) {
				if (isIntersecting) {
					observer.unobserve(target);
					target.classList.add("revealed");
					target.classList.remove("hidden");
				}
			}
		},
		{ rootMargin: "0px 0px -15% 0px" },
	);
	for (const summary of document.querySelectorAll(".summary")) {
		summary.classList.add("hidden");
		observer.observe(summary);
	}
}

// 改行コードを LF に統一し、全行を同じ幅に揃える
// （runPattern4 は1行200文字 + 改行を前提に上下の文字を参照する）
function normalizeArt(text) {
	return text
		.trimEnd()
		.split(/\r?\n/)
		.map((line) => line.padEnd(200))
		.join("\n");
}

async function runPattern1(art) {
	const artElement = document.getElementById(artElementId);
	if (!(artElement instanceof HTMLPreElement)) {
		throw new Error(`'${artElementId}' not a pre element`);
	}
	const uniqueChars = [];
	for (let i = 0; i < art.length; i++) {
		if (!uniqueChars.includes(art[i]) && art[i] !== "\n") {
			uniqueChars.push(art[i]);
		}
	}
	let currentState = "";
	for (let i = 0; i < art.length; i++) {
		if (art[i] !== "\n") {
			currentState += " ";
		} else {
			currentState += "\n";
		}
	}
	let timePassed = 0;
	while (currentState !== art) {
		let nextState = "";
		for (let i = 0; i < art.length; i++) {
			if (currentState[i] !== art[i]) {
				if (currentState[i] === " ") {
					if (Math.random() < 0.05) {
						nextState += uniqueChars[Math.floor(Math.random() * uniqueChars.length)];
					} else {
						nextState += " ";
					}
				} else {
					if (timePassed > 3000 && Math.random() < 0.2) {
						nextState += art[i];
					} else {
						nextState += uniqueChars[Math.floor(Math.random() * uniqueChars.length)];
					}
				}
			} else {
				nextState += currentState[i];
			}
		}
		artElement.innerText = nextState;
		currentState = nextState;
		await wait(50);
		timePassed += 50;
	}
}

async function runPattern2(art) {
	const artElement = document.getElementById(artElementId);
	if (!(artElement instanceof HTMLPreElement)) {
		throw new Error(`'${artElementId}' not a pre element`);
	}
	const uniqueChars = [];
	for (let i = 0; i < art.length; i++) {
		if (!uniqueChars.includes(art[i]) && art[i] !== "\n") {
			uniqueChars.push(art[i]);
		}
	}
	let currentState = "";
	for (let i = 0; i < art.length; i++) {
		if (art[i] !== "\n") {
			currentState += " ";
		} else {
			currentState += "\n";
		}
	}

	const loop = ["|", "/", "-", "\\"];
	let timePassed = 0;
	while (currentState !== art) {
		let nextState = "";
		for (let i = 0; i < art.length; i++) {
			if (currentState[i] === "\n") {
				nextState += "\n";
			} else if (loop.includes(currentState[i])) {
				const rand = Math.random();
				let chance;
				if (timePassed > 3000) {
					chance = 0.2;
				} else if (timePassed > 2000) {
					chance = 0.15;
				} else {
					chance = 0.1;
				}
				if (rand < chance) {
					nextState += art[i];
				} else {
					const nextLoopIndex = (loop.indexOf(currentState[i]) + 1) % loop.length;
					nextState += loop[nextLoopIndex];
				}
			} else if (currentState[i] !== art[i]) {
				const rand = Math.random();
				let chance;
				if (timePassed > 3000) {
					chance = 0.05;
				} else if (timePassed > 1000) {
					chance = 0.02;
				} else if (timePassed > 500) {
					chance = 0.01;
				} else {
					chance = 0.005;
				}
				if (rand < chance) {
					nextState += loop[0];
				} else {
					nextState += currentState[i];
				}
			} else {
				nextState += currentState[i];
			}
		}
		artElement.innerText = nextState;
		currentState = nextState;
		await wait(50);
		timePassed += 50;
	}
}

async function runPattern3(art) {
	const artElement = document.getElementById(artElementId);
	if (!(artElement instanceof HTMLPreElement)) {
		throw new Error(`'${artElementId}' not a pre element`);
	}
	const uniqueChars = [];
	for (let i = 0; i < art.length; i++) {
		if (!uniqueChars.includes(art[i]) && art[i] !== "\n") {
			uniqueChars.push(art[i]);
		}
	}
	let currentState = "";
	for (let i = 0; i < art.length; i++) {
		if (art[i] !== "\n") {
			currentState += " ";
		} else {
			currentState += "\n";
		}
	}

	const chars = [
		" ",
		".",
		"'",
		",",
		";",
		":",
		"c",
		"l",
		"o",
		"d",
		"x",
		"k",
		"O",
		"0",
		"K",
		"X",
		"N",
		"W",
	];
	let timePassed = 0;
	while (currentState !== art) {
		let nextState = "";
		for (let i = 0; i < art.length; i++) {
			if (currentState[i] === "\n") {
				nextState += "\n";
			} else if (currentState[i] !== art[i]) {
				const charIndex = chars.indexOf(currentState[i]);
				const rand = Math.random();
				let chance;
				if (timePassed > 3000) {
					chance = 0.2;
				} else if (timePassed > 2000) {
					chance = 0.1;
				} else if (timePassed > 1000) {
					chance = 0.05;
				} else {
					chance = 0.01;
				}
				if (rand < chance) {
					nextState += chars[charIndex + 1];
				} else {
					nextState += currentState[i];
				}
			} else {
				nextState += currentState[i];
			}
		}
		artElement.innerText = nextState;
		currentState = nextState;
		await wait(50);
		timePassed += 50;
	}
}

async function runPattern4(art) {
	const artElement = document.getElementById(artElementId);
	if (!(artElement instanceof HTMLPreElement)) {
		throw new Error(`'${artElementId}' not a pre element`);
	}
	const uniqueChars = [];
	for (let i = 0; i < art.length; i++) {
		if (!uniqueChars.includes(art[i]) && art[i] !== "\n" && art[i] !== " ") {
			uniqueChars.push(art[i]);
		}
	}
	let currentState = "";
	for (let i = 0; i < art.length; i++) {
		if (art[i] !== "\n") {
			currentState += " ";
		} else {
			currentState += "\n";
		}
	}

	let timePassed = 0;
	while (currentState !== art) {
		let nextState = "";
		for (let i = 0; i < art.length; i++) {
			if (currentState[i] === "\n") {
				nextState += "\n";
			} else if (currentState[i] !== art[i]) {
				if (currentState[i] === " ") {
					const topIndexMaybe = i - 201;
					const bottomIndexMaybe = i + 201;
					const leftIndexMaybe = i - 1;
					const rightIndexMaybe = i + 1;

					let chance = 0.001;
					if (
						topIndexMaybe >= 0 &&
						topIndexMaybe < art.length &&
						currentState[topIndexMaybe] !== " " &&
						currentState[topIndexMaybe] !== "\n"
					) {
						chance += 0.1;
					}
					if (
						bottomIndexMaybe >= 0 &&
						bottomIndexMaybe < art.length &&
						currentState[bottomIndexMaybe] !== " " &&
						currentState[bottomIndexMaybe] !== "\n"
					) {
						chance += 0.1;
					}
					if (
						leftIndexMaybe >= 0 &&
						leftIndexMaybe < art.length &&
						currentState[leftIndexMaybe] !== " " &&
						currentState[leftIndexMaybe] !== "\n"
					) {
						chance += 0.1;
					}
					if (
						rightIndexMaybe >= 0 &&
						rightIndexMaybe < art.length &&
						currentState[rightIndexMaybe] !== " " &&
						currentState[rightIndexMaybe] !== "\n"
					) {
						chance += 0.1;
					}
					if (Math.random() < chance) {
						nextState += uniqueChars[Math.floor(Math.random() * uniqueChars.length)];
					} else {
						nextState += currentState[i];
					}
				} else {
					if (Math.random() < 0.2) {
						nextState += art[i];
					} else {
						nextState += uniqueChars[Math.floor(Math.random() * uniqueChars.length)];
					}
				}
			} else {
				nextState += currentState[i];
			}
		}
		artElement.innerText = nextState;
		currentState = nextState;
		await wait(50);
		timePassed += 50;
	}
}

async function wait(ms) {
	return new Promise((r) => {
		frameTimer = setTimeout(r, ms);
	});
}
