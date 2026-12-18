// The three views share a single timeline. Reversing it never resets the swimming pose.
export function honuControls(root: HTMLElement, schedule: () => void) {
  const panel = root.querySelector<HTMLElement>('[data-honu-view]')!;
  const rotate = panel.querySelector<HTMLButtonElement>('[data-orbit]')!;
  const buttons = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-phase]'));
  let phase = 2,
    target = 2,
    hold = 0,
    angle = 0,
    goal = 0;
  let intro = true,
    phaseFrom = 2,
    step = 0;
  let pointer: number | undefined,
    startX = 0,
    startAngle = 0,
    dragged = false;
  const controller = new AbortController();
  const options = { signal: controller.signal };

  function select(next: number) {
    phaseFrom = phase;
    target = next;
    step = 0;
    buttons.forEach((b) =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.phase) === next)),
    );
    schedule();
  }
  function spin(delta: number) {
    goal += delta;
    schedule();
  }
  buttons.forEach((b) =>
    b.addEventListener(
      'click',
      () => {
        intro = false;
        select(Number(b.dataset.phase));
      },
      options,
    ),
  );
  rotate.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        spin(e.key === 'ArrowLeft' ? -Math.PI / 4 : Math.PI / 4);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goal = Math.round(angle / (Math.PI * 2)) * Math.PI * 2;
        schedule();
      }
    },
    options,
  );
  rotate.addEventListener(
    'click',
    (e) => {
      if (!dragged || !e.detail) spin(Math.PI * 0.5);
    },
    options,
  );
  rotate.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      pointer = e.pointerId;
      startX = e.clientX;
      dragged = false;
      startAngle = angle;
      rotate.setPointerCapture(pointer);
    },
    options,
  );
  rotate.addEventListener(
    'pointermove',
    (e) => {
      if (pointer !== e.pointerId) return;
      const dist = e.clientX - startX;
      if (Math.abs(dist) > 4) dragged = true;
      if (!dragged) return;
      goal = startAngle - (dist * 5.8) / rotate.clientWidth;
      schedule();
    },
    options,
  );
  rotate.addEventListener(
    'lostpointercapture',
    () => {
      pointer = undefined;
    },
    options,
  );

  return {
    resize(space: number, phone: boolean) {
      panel.style.setProperty('--honu-space', space + 'px');
      panel.toggleAttribute('data-compact', phone && space < 232);
    },
    replay() {
      intro = true;
      hold = 0;
      select(2);
      phase = phaseFrom = 2;
      goal = Math.round(angle / (Math.PI * 2)) * Math.PI * 2;
    },
    update(dt: number, d: number, reduced: boolean, scrub?: number) {
      if (reduced && intro) {
        intro = false;
        select(0);
      }
      if (intro && scrub !== undefined) {
        phase = scrub;
        if (target !== Math.round(phase)) select(Math.round(phase));
      } else if (intro && Math.abs(d) < 0.28) {
        hold += dt;
        if (hold > 0.42 && target === 2) select(1);
        if (hold > 1.42) {
          select(0);
          intro = false;
        }
      }
      if (!intro || scrub === undefined) {
        step = reduced ? 1 : Math.min(1, step + dt / (0.68 + 0.21 * Math.abs(phaseFrom - target)));
        phase = phaseFrom + (target - phaseFrom) * step * step * (3 - 2 * step);
      }
      angle +=
        (goal - angle) * (reduced ? 1 : 1 - Math.exp(-dt * (pointer === undefined ? 7 : 22)));
      return { angle, phase };
    },
    release() {
      controller.abort();
    },
  };
}
