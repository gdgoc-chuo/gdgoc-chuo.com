"use strict";

// 記事やプロジェクトのリンクを押したら、選んだものが点滅してからページを移る
const chooseTargets = ".entry-title a, #project-tiles a, .project-links a, .features h3 a";

document.addEventListener("click", (event) => {
	const link = event.target.closest(chooseTargets);
	// 新しいタブで開く操作はそのままにする
	if (!link?.href || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
		return;
	}
	event.preventDefault();
	if (document.querySelector(".chosen")) {
		return;
	}
	(link.closest(".entry, .features li") ?? link).classList.add("chosen");
	setTimeout(() => {
		location.href = link.href;
	}, 600);
});

// ブラウザの「戻る」で戻ってきたときに、選んだ状態を残さない
window.addEventListener("pageshow", () => {
	document.querySelector(".chosen")?.classList.remove("chosen");
});
