"use strict";

enablePhotos();

// 写真をつかんで好きな場所に動かせる。つかんだ写真はいちばん上に来る
function enablePhotos() {
	const photos = document.getElementById("photos");
	let top = 1;
	photos.classList.add("ready");
	document.getElementById("photos-hint").hidden = false;

	for (const photo of photos.querySelectorAll(".photo")) {
		let x = 0;
		let y = 0;
		let start;
		photo.addEventListener("pointerdown", (event) => {
			start = { x: event.clientX - x, y: event.clientY - y };
			photo.setPointerCapture(event.pointerId);
			photo.classList.add("held");
			photo.style.zIndex = ++top;
		});
		photo.addEventListener("pointermove", (event) => {
			if (!start) {
				return;
			}
			x = event.clientX - start.x;
			y = event.clientY - start.y;
			photo.style.setProperty("--x", `${x}px`);
			photo.style.setProperty("--y", `${y}px`);
		});
		const release = () => {
			start = undefined;
			photo.classList.remove("held");
		};
		photo.addEventListener("pointerup", release);
		photo.addEventListener("pointercancel", release);
	}
}
