const root = document.body;

function randomizeBackground() {
    const x = (Math.random() - 0.5) * 8;
    const y = (Math.random() - 0.5) * 8;

    const scale = 1.10 + Math.random() * 0.10;

    const rotate = (Math.random() - 0.5) * 4;

    root.style.setProperty("--bg-x", `${x}%`);
    root.style.setProperty("--bg-y", `${y}%`);
    root.style.setProperty("--bg-scale", scale);
    root.style.setProperty("--bg-rotate", `${rotate}deg`);
}

randomizeBackground();

setInterval(randomizeBackground, 5000);