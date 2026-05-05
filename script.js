const canvas = document.getElementById("watch-canvas");
const context = canvas.getContext("2d");

canvas.width = 1920;
canvas.height = 1080;

const frameCount = 192;
const currentFrame = index => (
    `_MConverter.eu_video/${(index + 1).toString().padStart(5, '0')}.png`
);

const images = [];
const watch = { frame: 0 };

let loadedImages = 0;
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const loader = document.getElementById('loader');

function preloadImages() {
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.onload = () => {
            loadedImages++;
            const progress = (loadedImages / frameCount) * 100;
            progressBar.style.width = `${progress}%`;
            progressText.innerText = `${Math.floor(progress)}%`;

            if (loadedImages === frameCount) {
                setTimeout(() => {
                    loader.style.opacity = '0';
                    setTimeout(() => {
                        loader.style.visibility = 'hidden';
                        initAnimation();
                    }, 1000);
                }, 500);
            }
        };
        img.onerror = () => {
            loadedImages++;
            console.error(`Failed to load image: ${currentFrame(i)}`);
        };
        img.src = currentFrame(i);
        images.push(img);
    }
}

function render() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (images[watch.frame]) {
        context.drawImage(images[watch.frame], 0, 0, canvas.width, canvas.height);
    }
}

// Smooth scrolling with Lenis
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    lerp: 0.1,
});

lenis.on('scroll', () => {
    if (window.ScrollTrigger) ScrollTrigger.update();
});

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

function initAnimation() {
    render();

    gsap.registerPlugin(ScrollTrigger);

    // Scrub all 192 frames across the full scroll container
    gsap.to(watch, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "#scroll-container",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
            onUpdate: render
        }
    });

    function resize() {
        const windowRatio = window.innerWidth / window.innerHeight;
        const canvasRatio = 1920 / 1080;

        let targetWidth, targetHeight;

        if (windowRatio > canvasRatio) {
            targetWidth = window.innerWidth;
            targetHeight = window.innerWidth / canvasRatio;
        } else {
            targetHeight = window.innerHeight;
            targetWidth = window.innerHeight * canvasRatio;
        }

        canvas.style.width = `${targetWidth}px`;
        canvas.style.height = `${targetHeight}px`;
        canvas.style.position = 'absolute';
        canvas.style.left = '50%';
        canvas.style.top = '50%';
        canvas.style.transform = 'translate(-50%, -50%)';
    }

    window.addEventListener("resize", resize);
    resize();

    ScrollTrigger.refresh();
}

window.addEventListener('load', preloadImages);
