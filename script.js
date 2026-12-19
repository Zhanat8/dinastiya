const PRICES = {
  hair: { title: 'Волосы', items: [
    ['Женские стрижки', '1 000–1 500 ₽'],
    ['Женские стрижки креативные', '1 200–2 000 ₽'],
    ['Стрижка кончиков', '500–1 000 ₽'],
    ['Стрижка чёлки', '300 ₽'],
    ['Укладка волос', '1 000–1 500 ₽'],
    ['Причёски', '700–5 000 ₽'],
    ['Мытьё головы (женское)', 'от 200 ₽'],
    ['Мужские стрижки', '300–1 000 ₽'],
    ['Мытьё головы (мужское)', '100 ₽'],
    ['Детские стрижки', '300–800 ₽'],
    ['Стрижки пенсионерам', '300–700 ₽']
  ]},
  color: { title: 'Цвет', items: [
    ['Окрашивание в один тон', '900–1 500 ₽'],
    ['Тонирование волос', '900–1 600 ₽'],
    ['Мелирование на фольгу', '80–150 ₽', 'до 20 прядей, цена за прядь'],
    ['Мелирование на фольгу', '2 700–3 800 ₽', 'свыше 20 прядей'],
    ['Мелирование через шапочку', 'от 1 700 ₽'],
    ['Креативное окрашивание', '1 500–2 500 ₽'],
    ['Сложное окрашивание', 'от 8 000 ₽', 'балаяж, шатуш, омбре, Эйр тач'],
    ['Смывка', '900–1 500 ₽', 'снятие косметического цвета']
  ]},
  care: { title: 'Уход', items: [
    ['СПА-процедура «Облака»', '1 000 ₽'],
    ['СПА-процедуры для волос', '1 000–1 500 ₽'],
    ['Карвинг', 'от 2 500 ₽', 'химическая завивка, прикорневой объём, флиссинг'],
    ['Диагностика волос и кожи головы', '1 000 ₽', 'с трихометром, с консультацией']
  ]},
  look: { title: 'Образ', items: [
    ['Маникюр', '1 500–4 000 ₽'],
    ['Окрашивание и коррекция бровей', '400–1 000 ₽'],
    ['Мехенди', '300–1 000 ₽'],
    ['Макияж', '1 000–2 000 ₽'],
    ['Брейды (косы)', '2 000–2 500 ₽'],
    ['Вертикальный солярий', '35 ₽', 'за минуту']
  ]}
};

const tabs = document.getElementById('tabs');
const ledger = document.getElementById('ledger');
const q = document.getElementById('q');
const norm = s => s.toLowerCase().replace(/ё/g, 'е');

const row = ([n, p, s], i, cat) =>
  `<li style="--i:${i}"><span class="n">${n}${s ? `<small>${s}</small>` : ''}${cat ? `<em>${cat}</em>` : ''}</span><span class="dots"></span><span class="p">${p}</span></li>`;

function selectTab(key, { scroll = true } = {}) {
  [...tabs.children].forEach(b => {
    const on = b.dataset.k === key;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    if (on && scroll && tabs.scrollWidth > tabs.clientWidth)
      tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  });
}

function show(key) {
  q.value = '';
  selectTab(key);
  ledger.innerHTML = PRICES[key].items.map((it, i) => row(it, i)).join('');
}

function search(text) {
  const t = norm(text.trim());
  if (!t) return show(document.querySelector('.tab[aria-selected="true"]')?.dataset.k || 'hair');
  selectTab(null);
  const hits = [];
  Object.values(PRICES).forEach(c => c.items.forEach(it => {
    if (norm(it.join(' ')).includes(t)) hits.push([it, c.title]);
  }));
  ledger.innerHTML = hits.length
    ? hits.map(([it, cat], i) => row(it, i, cat)).join('')
    : `<li class="empty">Такой услуги в прайсе нет. <a href="#houses">Посмотрите все направления</a>.</li>`;
}

Object.entries(PRICES).forEach(([k, v]) => {
  const b = document.createElement('button');
  b.className = 'tab'; b.dataset.k = k; b.textContent = v.title;
  b.setAttribute('role', 'tab'); b.type = 'button';
  b.onclick = () => show(k);
  b.onkeydown = e => {
    const keys = Object.keys(PRICES), i = keys.indexOf(k);
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const nk = keys[(i + d + keys.length) % keys.length];
    show(nk); tabs.querySelector(`[data-k="${nk}"]`).focus();
  };
  tabs.appendChild(b);
});
show('hair');
q.addEventListener('input', () => search(q.value));

document.querySelectorAll('[data-go]').forEach(a =>
  a.addEventListener('click', () => show(a.dataset.go)));

// header + мобильное меню
const header = document.getElementById('top');
const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 30), { passive: true });

function setMenu(open) {
  header.classList.toggle('menu', open);
  document.body.classList.toggle('lock', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
burger.onclick = () => setMenu(!header.classList.contains('menu'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.querySelector('.brand').addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
matchMedia('(min-width:981px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

// подсветка текущего раздела в меню
const links = [...nav.querySelectorAll('a[href^="#"]')];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
['houses', 'prices', 'visit'].forEach(id => spy.observe(document.getElementById(id)));

// подсветка за курсором (только на устройствах с мышью)
const glow = document.getElementById('glow');
if (matchMedia('(pointer:fine)').matches) {
  addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
} else glow.style.display = 'none';

// появление при прокрутке
document.querySelectorAll('.house,.pricebar,.ledger,.info div,.map,h2,.note').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));
