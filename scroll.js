/* Starts the scroll engine on the front page and the steering wheel page. With reduced motion the pinned acts become ordinary sections. */
(function () {
  if (!window.ScrollCraft) return document.documentElement.classList.remove("js");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll('[data-sc-act="pin"], [data-sc-act="scrub"]').forEach(function (act) {
      act.setAttribute("data-sc-act", "flow");
      act.querySelectorAll("[data-sc-cue]").forEach(function (cue) { cue.removeAttribute("data-sc-cue"); });
    });
  }
  ScrollCraft.mount(document.body);
})();

/* Steering wheel page, Outcomes: scrolling plays the film, and each result fades to the next */
(() => {
  const act = document.querySelector('.apart');
  if (!act) return;
  const video = act.querySelector('video'), sheets = [...act.querySelectorAll('.apart__sheet')];
  // Passing each of these points shows the next result, and scrolling back returns the one before. The film moves most around them.
  const cuts = [.165, .358, .552, .745, .939];
  const film = [[0, 0], [.138, .6], [.193, 1.4], [.331, 1.9], [.387, 2.9], [.524, 3.9], [.58, 5], [.718, 5.8], [.773, 9.6], [.911, 10.2], [.967, 12], [1, 13.2]];
  const tall = matchMedia('(max-width: 900px) and (min-height: 640px), (min-width: 901px) and (min-height: 560px)'); // the same test as the pinned styles
  const unit = x => Math.min(1, Math.max(0, x));
  let asked = false, goal = 0, now = 0, ticking = false;
  const show = n => sheets.forEach((s, i) => s.classList.toggle('is-on', i === n)); // the fade is in the styles, so it always finishes
  show(0);
  function seek() { // the film eases toward the scroll position, so wheel steps do not show
    ticking = Math.abs(goal - now) > .02;
    if (!ticking) return;
    now += (goal - now) * .2;
    if (video.readyState > 1 && !video.seeking) video.currentTime = now;
    requestAnimationFrame(seek);
  }
  function paint() {
    if (!act.classList.contains('sc-act--pinned')) return;
    if (!tall.matches) return;
    const r = act.getBoundingClientRect(), h = innerHeight;
    if (r.top > 2 * h || r.bottom < -h) return;
    if (!asked) {
      asked = true;
      fetch(video.dataset.src).then(x => x.ok ? x.blob() : Promise.reject()).then(b => URL.createObjectURL(b)).catch(() => video.dataset.src).then(src => { video.preload = 'auto'; video.src = src; });
    }
    const p = unit(-r.top / (r.height - h));
    show(cuts.filter(c => p > c).length);
    let i = 1;
    while (i < film.length - 1 && p > film[i][0]) i++;
    const [a, ta] = film[i - 1], [b, tb] = film[i];
    goal = ta + (tb - ta) * (p - a) / (b - a);
    act.style.setProperty('--z', 1.12 + .4 * Math.max(unit((2.5 - goal) / 1.5), unit((goal - 11) / 1.5))); // phones: closer while the wheel is whole
    if (!ticking) seek();
  }
  video.addEventListener('error', () => { video.src = video.dataset.src; }, { once: true }); // a browser that will not play a blob gets the file itself
  const queue = () => requestAnimationFrame(paint);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
  video.addEventListener('loadeddata', () => { video.play().then(() => video.pause(), () => {}).then(() => { now = goal + .05; seek(); }); }); // iPhones draw no frame until a clip has played
})();
