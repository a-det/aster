// The supplied clip has two full-size stills and 73 cropped frames at 24 fps.
export function createPickup(canvas) {
    if (!canvas.getContext) return null;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const layer = document.createElement('canvas');
    layer.width = 472;
    layer.height = 416;
    const pen = layer.getContext('2d');
    const mask = layer.cloneNode();
    const brush = mask.getContext('2d');
    brush.filter = 'blur(6px)';
    brush.fillRect(108, 15, 400, 450);
    brush.fillRect(19, 258, 480, 200);

    const sources = /* pickup frames */ Array.from({ length: 74 }, (_, i) => 'src/pickup/' + (i + 1) + '.webp');
    const frames = sources.map(src => {
        const image = new Image();
        image.src = src;
        return image;
    });
    const last = frames.pop();
    const ready = Promise.all(frames.map(image => image.decode())).then(() => true, () => false);
    const duration = (frames.length - 1) * 1000 / 24;
    let request;

    // Clock centre, width and rotation once the thumb has cleared the lock screen.
    // Coordinates use the cropped frames, with linear interpolation between poses.
    const poses = [
        [36,375,171,47,-2], [38,367,145,49,9], [40,355,124,50,15],
        [42,345,109,57,14], [44,329,104,62,13], [46,305,104,67,8],
        [47,291,107,69,7], [48,279,111,71,3], [49,268,112,72,1],
        [50,262,114,73,-1], [52,251,115,75,-2], [54,247,115,76,-2],
        [57,246,109,78,-2], [61,248,99,80,-2], [64,244,99,81,-2],
        [68,242,99,81,-2], [73,239,97,81,-2]
    ];
    function clock(ctx, frame, time) {
        const index = poses.findIndex(p => p[0] >= frame);
        const b = poses[index], a = poses[index - 1] || b;
        const t = (frame - a[0]) / (b[0] - a[0] || 1);
        const [,x,y,width,angle] = a.map((v,i) => v + (b[i] - v) * t);
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(angle * Math.PI / 180);
        ctx.scale(width / 80, width / 80);
        ctx.fillStyle = '#090f1d';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 6;
        ctx.fillRect(-45,-14,90,40);
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.font = '28px Arial';
        ctx.fillText(time,0,10);
        ctx.font = '8px Arial';
        ctx.fillText('Friday, 20 November',0,22);
        ctx.restore();
    }

    function render(ms, time) {
        const frame = 1 + Math.floor(ms * 24 / 1000);
        context.clearRect(0, 0, canvas.width, canvas.height);
        if (ms < duration) {
            pen.globalCompositeOperation = 'copy';
            pen.drawImage(frames[frame - 1], 0, 0);
            pen.globalCompositeOperation = 'source-over';
            if (frame >= 36) clock(pen, frame, time);
            pen.globalCompositeOperation = 'destination-in';
            pen.drawImage(mask, 0, 0);
            context.globalAlpha = Math.min(1, ms / 110);
            const x = canvas.width / 832, y = canvas.height / 464;
            context.drawImage(layer, 360*x, 48*y, 472*x, 416*y);
        }
        if (ms > duration - 100) {
            context.globalAlpha = 1 - (duration - ms) / 100;
            context.drawImage(last, 0, 0);
        }
        context.globalAlpha = 1;
        if (ms > duration - 100) {
            context.save();
            context.setTransform(2,0,0,2,730,98);
            clock(context, 73, time);
            context.restore();
        }

        // Remove the blank laptop display while keeping the fingers and phone in front.
        context.clearRect(378, 62, 552, 512);
        if (frame < 42) {
            context.clearRect(930, 62, 350, 512);
            return;
        }
        // Scan from the left so the white clock digits stay opaque.
        const area = context.getImageData(930, 62, 350, 512);
        const pixels = area.data;
        for (let y = 0; y < area.height; y++) {
            for (let x = 0; x < area.width; x++) {
                const i = (y * area.width + x) * 4;
                const white = Math.min(pixels[i], pixels[i+1], pixels[i+2]);
                const tray = y >= 472;
                if (y > 8 && pixels[i+3] && (tray ? pixels[i] > 80 && pixels[i] > pixels[i+2] : white < 175)) break;
                pixels[i+3] = 0;
            }
        }
        context.putImageData(area, 930, 62);
    }

    return {
        clear() {
            cancelAnimationFrame(request);
            context.clearRect(0, 0, canvas.width, canvas.height);
        },
        async play(animate, current, finish, time) {
            await last.decode().catch(() => {});
            const moving = animate && await ready;
            if (!current()) return;
            const start = performance.now();
            function tick(now) {
                if (!current()) return;
                const elapsed = moving ? Math.min(duration, Math.max(0, now - start)) : duration;
                if (last.naturalWidth) render(elapsed, time);
                if (elapsed < duration) request = requestAnimationFrame(tick);
                else finish();
            }
            tick(start);
        }
    };
}
