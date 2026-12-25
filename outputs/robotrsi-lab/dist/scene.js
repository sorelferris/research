(() => {
  "use strict";

  const assets = new URL("scene-assets/", document.currentScript?.src || document.baseURI);
  const descriptions = [
    "真机故障场景示意。一台移动机械臂夹着包装纸，停在垃圾桶上方。",
    "真机到位后运动接口返回容差错误。橙色标记指向停住的末端，包装纸仍在夹爪之间。",
    "系统离线回放记录，复核关节位姿与释放序列。图中机械臂保持故障时的姿态。",
    "下一次执行修订后的放置技能。夹爪已打开，包装纸落向垃圾桶。"
  ];

  const frames = new Map();
  let active = 0;
  let canvas;
  let observer;

  function frame(name) {
    if (frames.has(name)) return frames.get(name);
    const img = new Image();
    img.addEventListener("load", draw);
    img.src = new URL(name + ".webp", assets).href;
    frames.set(name, img);
    return img;
  }

  function sight(ctx, x, y, radius, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const angle = i * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * (radius + 3), y + Math.sin(angle) * (radius + 3));
      ctx.lineTo(x + Math.cos(angle) * (radius + 9), y + Math.sin(angle) * (radius + 9));
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width, height = rect.height;
    if (width < 1 || height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bitmapWidth = Math.round(width * dpr);
    const bitmapHeight = Math.round(height * dpr);
    if (bitmapWidth !== canvas.width || bitmapHeight !== canvas.height) {
      canvas.width = bitmapWidth;
      canvas.height = bitmapHeight;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0f181d";
    ctx.fillRect(0, 0, width, height);

    const name = active === 3 ? "release" : "hold";
    const img = frame(name);
    if (!img.complete || !img.naturalWidth) return;

    // The source plate includes studio margins. Slight crops on short panels retain the entire arm.
    const aspect = img.naturalWidth / img.naturalHeight;
    const drawnWidth = Math.min(width, height * aspect * 1.03);
    const drawnHeight = drawnWidth / aspect;
    const x = (width - drawnWidth) / 2, y = (height - drawnHeight) / 2;
    ctx.drawImage(img, x, y, drawnWidth, drawnHeight);

    if (active === 1 || active === 2) {
      const u = dx => x + dx * drawnWidth;
      const v = dy => y + dy * drawnHeight;
      const radius = Math.max(10, drawnWidth * 0.036);
      if (active === 1) {
        sight(ctx, u(0.701), v(0.527), radius, "#eda562");
      } else {
        sight(ctx, u(0.701), v(0.527), radius, "#91e2c4");
        sight(ctx, u(0.376), v(0.174), radius * 0.65, "#91e2c4");
      }
    }
  }

  function mount(container) {
    if (!container) return;
    observer?.disconnect();
    window.removeEventListener("resize", draw);
    canvas?.remove();
    canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", descriptions[active]);
    canvas.style.cssText = "display:block;width:100%;height:100%;";
    container.appendChild(canvas);
    frame("hold");
    frame("release");
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(draw);
      observer.observe(canvas);
    } else {
      window.addEventListener("resize", draw, { passive: true });
    }
    draw();
  }

  function setStep(index) {
    const next = Number(index);
    if (!Number.isInteger(next) || next < 0 || next >= descriptions.length) return;
    active = next;
    if (canvas) canvas.setAttribute("aria-label", descriptions[active]);
    draw();
  }

  window.RobotScene = { mount, setStep };
})();
