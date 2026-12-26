"use strict";

// 選択そのものは HTML と CSS だけで動く。ここではゲームらしい演出とキー操作を加える。
const list = document.getElementById("projects");
const random = document.getElementById("random");
const randomImage = document.getElementById("random-image");
random.hidden = false;
list.classList.add("ready");
const projects = [...list.querySelectorAll(".project")].map((element) => {
	const name = element.querySelector(".project-name");
	return {
		element,
		radio: element.querySelector("input"),
		tile: element.querySelector(".project-tile"),
		image: element.querySelector(".project-image img"),
		name,
		text: name.textContent,
	};
});
let shown;
let scrambleTimer;
let run = 0; // 選び直すたびに増やし、前の演出を途中で止める

// タイルを押したときは「決定」、矢印キーで動かしたときは「移動」として扱う
let pointed = false;
list.addEventListener("pointerdown", () => {
	pointed = true;
});
document.addEventListener("keydown", () => {
	pointed = false;
}, true);
for (const project of projects) {
	project.radio.addEventListener("click", () => {
		if (pointed) {
			decide(project);
		} else {
			move(project);
		}
	});
}

// /projects#3 のように番号を付けて開くと、そのプロジェクトを選んだ状態にする
const linked = projects[Number(location.hash.slice(1)) - 1];
if (linked && linked.element !== random) {
	linked.radio.checked = true;
}

// ブラウザの「戻る」では前に選んだものが残っているので、表示を合わせる
window.addEventListener("pageshow", () => {
	const checked = selected();
	if (checked.element === random) {
		projects[0].radio.checked = true;
	}
	if (selected() !== shown) {
		show(selected());
	}
});

document.addEventListener("keydown", (event) => {
	if (event.ctrlKey || event.metaKey || event.altKey) {
		return;
	}
	const onRadio = document.activeElement.matches("#projects input");
	if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && !onRadio) {
		step(event.key === "ArrowRight" ? 1 : -1);
		selected().radio.focus();
		event.preventDefault();
	} else if (event.key === "Enter" && (onRadio || document.activeElement === document.body)) {
		event.preventDefault();
		decide(selected());
		selected().element.querySelector(".project-links a")?.click();
	} else if (event.key.toLowerCase() === "r") {
		decide(projects.at(-1));
	}
});

// スマホでは、詳細を左右にスワイプしても選べる
let touchStart;
list.addEventListener(
	"touchstart",
	(event) => {
		const { clientX, clientY } = event.touches[0];
		touchStart = event.touches.length === 1 ? { x: clientX, y: clientY } : undefined;
	},
	{ passive: true },
);
list.addEventListener("touchend", (event) => {
	if (!touchStart) {
		return;
	}
	const x = event.changedTouches[0].clientX - touchStart.x;
	const y = event.changedTouches[0].clientY - touchStart.y;
	if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) {
		step(x < 0 ? 1 : -1);
	}
});

function selected() {
	return projects.find(({ radio }) => radio.checked);
}

function step(distance) {
	const next = projects.indexOf(selected()) + distance + projects.length;
	move(projects[next % projects.length]);
}

function pause(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

// 移動: 点滅させずに、すぐ切り替える
function move(project) {
	run++;
	stopEffects();
	project.radio.checked = true;
	if (project !== shown) {
		show(project);
	}
}

function stopEffects() {
	for (const { tile } of projects) {
		tile.classList.remove("blink", "rolling");
	}
}

// 決定: タイルが点滅してから、上の画面を切り替える。ランダムなら回り始める
async function decide(project) {
	const current = ++run;
	stopEffects();
	project.radio.checked = true;
	project.tile.getBoundingClientRect(); // 続けて選んでも点滅をやり直す
	project.tile.classList.add("blink");
	await pause(400);
	if (current !== run) {
		return;
	}
	const previous = shown;
	if (project !== shown) {
		show(project);
	}
	if (project.element === random) {
		roll(current, previous);
	}
}

function show(project) {
	shown?.element.classList.remove("shown");
	shown = project;
	project.element.classList.add("shown");
	scrambleName(project);
}

// ランダム: 画面の中で候補が次々に入れ替わり、だんだん遅くなって1つに決まる
async function roll(current, previous) {
	const candidates = projects.filter(({ element }) => element !== random);
	const start = Math.max(0, candidates.indexOf(previous));
	// 直前に見ていたものとは違うプロジェクトで止まる歩数
	const steps = candidates.length * 3 + 1 + Math.floor(Math.random() * (candidates.length - 1));
	let candidate;
	for (let i = 1; i <= steps; i++) {
		candidate?.tile.classList.remove("rolling");
		candidate = candidates[(start + i) % candidates.length];
		candidate.tile.classList.add("rolling");
		randomImage.src = candidate.image.src;
		randomImage.style.objectPosition = candidate.image.style.objectPosition;
		await pause(60 + 320 * (i / steps) ** 3);
		if (current !== run) {
			return;
		}
	}
	const focused = document.activeElement === projects.at(-1).radio;
	decide(candidate);
	if (focused) {
		candidate.radio.focus();
	}
}

// 名前をトップのロゴのようにばらばらの文字から組み立てる
function scrambleName(project) {
	clearInterval(scrambleTimer);
	for (const { name, text } of projects) {
		name.textContent = text;
	}
	const { name: element, text } = project;
	const chars = "<>/{}[]#$%&*+=";
	let fixed = 0;
	const update = () => {
		element.textContent = [...text]
			.map((char, i) => (i < fixed ? char : chars[Math.floor(Math.random() * chars.length)]))
			.join("");
		fixed += 0.5;
		if (fixed > text.length) {
			element.textContent = text;
			clearInterval(scrambleTimer);
		}
	};
	update();
	scrambleTimer = setInterval(update, 25);
}
