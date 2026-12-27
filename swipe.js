// The cards to try: swipe or use the buttons, like the kitchen check in the app.
const food = [
  ['Strawberries', 'strawberry', 'Expired yesterday', 'expired'],
  ['Spinach', 'spinach', 'Expires today', 'soon'],
  ['Milk', 'milk', 'Expires tomorrow', 'soon'],
  ['Bananas', 'banana', 'Expires in 3 days', 'week'],
  ['Bread', 'bread', 'Expires in 5 days', 'week'],
];
const deck = document.getElementById('deck');
const list = document.getElementById('list');
const empty = document.getElementById('empty');
const buttons = [...document.querySelectorAll('#answers button')];
let at, used, busy;

function card([name, picture, when, color], next) {
  const el = document.createElement('div');
  el.className = next ? 'card next' : 'card';
  el.innerHTML = `<div class="pic"><img src="art/${picture}.webp" alt="" draggable="false"></div>
    <h3>${name}</h3><span class="tile ${color}">${when}</span>
    <span class="stamp yes" aria-hidden="true">Used</span><span class="stamp no" aria-hidden="true">Thrown away</span>`;
  if (next) el.setAttribute('aria-hidden', 'true');
  return el;
}

function show() {
  busy = false;
  deck.replaceChildren();
  buttons.forEach((b) => (b.disabled = at === food.length));
  if (at === food.length) {
    const end = document.createElement('div');
    end.className = 'done';
    end.innerHTML = `<h3>Your kitchen is up to date</h3>
      <p>Used ${used}, thrown away ${food.length - used}</p><button type="button" class="again">Start again</button>`;
    end.querySelector('button').onclick = () => { start(); buttons[1].focus(); };
    deck.append(end);
    // The buttons just went off: keep the keyboard where the action is.
    if (document.activeElement === document.body || buttons.includes(document.activeElement)) {
      end.querySelector('button').focus({ preventScroll: true });
    }
    return;
  }
  if (food[at + 1]) deck.append(card(food[at + 1], true));
  const top = card(food[at], false);
  deck.append(top);
  drag(top);
}

function move(el, x) {
  el.style.transform = x ? `translateX(${x}px) rotate(${x / 18}deg)` : '';
  el.querySelector('.yes').style.opacity = Math.min(1, Math.max(0, x / 70));
  el.querySelector('.no').style.opacity = Math.min(1, Math.max(0, -x / 70));
}

function answer(way) {
  if (busy || at === food.length) return;
  busy = true;
  move(deck.lastElementChild, way * 620);
  // Both go on the list, as in the app: gone is gone.
  const [name, picture] = food[at];
  const line = document.createElement('li');
  line.innerHTML = `<img src="art/${picture}.webp" alt="">${name}`;
  list.append(line);
  empty.hidden = true;
  if (way > 0) used++;
  at++;
  setTimeout(show, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
}

function drag(el) {
  let from = null, x = 0;
  el.onpointerdown = (e) => {
    if (busy || e.button) return;
    from = e.clientX;
    el.setPointerCapture(e.pointerId);
    el.classList.add('held');
  };
  el.onpointermove = (e) => { if (from !== null) move(el, (x = e.clientX - from)); };
  const end = (go) => () => {
    if (from === null) return;
    from = null;
    el.classList.remove('held');
    if (go && Math.abs(x) > 90) answer(Math.sign(x)); else move(el, 0);
    x = 0;
  };
  el.onpointerup = end(true);
  el.onpointercancel = end(false); // the page scrolls instead
}

function start() {
  at = used = 0;
  list.replaceChildren();
  empty.hidden = false;
  show();
}
buttons.forEach((b) => (b.onclick = () => answer(+b.dataset.way)));
start();
