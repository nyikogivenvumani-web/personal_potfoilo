import { useEffect, useRef } from 'react';

// Snippets that stream down the screen, one character at a time per column.
const SNIPPETS = [
  'const room = await joinSession(id);',
  'app.get("/api/rooms", auth, list);',
  'SELECT * FROM sessions WHERE live;',
  'export default function App() {}',
  'useEffect(() => sync(), [room]);',
  'git commit -m "ship it"',
  'npm run build && deploy',
  'if (!user) return redirect("/");',
  'res.status(200).json({ ok: true });',
  'interface Student { id: string }',
  'def embed(text): return model(text)',
  'for (let i = 0; i < n; i++) {}',
  '<Route path="/room" />',
  'await supabase.from("rooms")',
  'stock.update({ qty: qty - 1 });',
  '01001110 01011001 01001011',
];

const FONT_SIZE = 16;
// Shades of light blue-green to match the site's accent.
const COLORS = ['#22d3ee', '#67e8f9', '#5eead4'];
const pickColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];
const FRAME_MS = 50; // ~20 fps keeps the "rain" feel and is light on the CPU

export default function CodeBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let columns = [];
    let width = 0;
    let height = 0;
    let rafId;
    let last = 0;

    const newStream = () => ({
      text: SNIPPETS[Math.floor(Math.random() * SNIPPETS.length)],
      index: 0,
    });

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.ceil(width / FONT_SIZE);
      columns = Array.from({ length: count }, () => ({
        y: Math.random() * -height, // stagger start positions above the screen
        speed: 0.6 + Math.random() * 0.9,
        color: pickColor(),
        ...newStream(),
      }));

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, width, height);
    };

    const draw = () => {
      // Translucent black wash leaves a fading trail behind each character.
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${FONT_SIZE}px "JetBrains Mono", "Fira Code", Consolas, monospace`;

      columns.forEach((col, i) => {
        const char = col.text[col.index % col.text.length];
        const x = i * FONT_SIZE;

        // Bright head, the trail fades out via the wash above.
        ctx.fillStyle = Math.random() > 0.96 ? '#ecfeff' : col.color;
        ctx.fillText(char, x, col.y);

        col.y += FONT_SIZE * col.speed;
        col.index += 1;

        if (col.y > height && Math.random() > 0.975) {
          col.y = 0;
          col.speed = 0.6 + Math.random() * 0.9;
          col.color = pickColor();
          Object.assign(col, newStream());
        }
      });
    };

    const loop = (time) => {
      if (time - last > FRAME_MS) {
        draw();
        last = time;
      }
      rafId = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) {
      // Paint a still frame instead of animating.
      for (let i = 0; i < 60; i++) draw();
    } else {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none opacity-50"
    />
  );
}
