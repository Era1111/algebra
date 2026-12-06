/* ТЖБ Алгебра — ортақ математикалық құралдар */
window.BLOCKS = [];

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };

/* ---------- Бөлшек (рационал сан) ---------- */
class Fr {
  constructor(n, d = 1) {
    if (d === 0) throw new Error('0-ге бөлу');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    this.n = n / g; this.d = d / g;
  }
  static of(x) { return x instanceof Fr ? x : new Fr(x, 1); }
  add(o) { o = Fr.of(o); return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Fr.of(o); return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Fr.of(o); return new Fr(this.n * o.n, this.d * o.d); }
  div(o) { o = Fr.of(o); return new Fr(this.n * o.d, this.d * o.n); }
  neg() { return new Fr(-this.n, this.d); }
  isInt() { return this.d === 1; }
  val() { return this.n / this.d; }
  tex() {
    if (this.d === 1) return String(this.n);
    return (this.n < 0 ? '-' : '') + '\\frac{' + Math.abs(this.n) + '}{' + this.d + '}';
  }
  /* ондық бөлшек түрінде (қазақша үтірмен), мүмкін болса */
  dec() {
    let d = this.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
    if (d !== 1) return null;
    return String(this.val()).replace('.', ',');
  }
}

/* ---------- Гаусс саны (бүтін комплекс сан) ---------- */
class G {
  constructor(re, im = 0) { this.re = re; this.im = im; }
  add(o) { return new G(this.re + o.re, this.im + o.im); }
  sub(o) { return new G(this.re - o.re, this.im - o.im); }
  mul(o) { return new G(this.re * o.re - this.im * o.im, this.re * o.im + this.im * o.re); }
  neg() { return new G(-this.re, -this.im); }
  conj() { return new G(this.re, -this.im); }
  scale(k) { return new G(this.re * k, this.im * k); }
  norm() { return this.re * this.re + this.im * this.im; }
  isZero() { return this.re === 0 && this.im === 0; }
  eq(o) { return this.re === o.re && this.im === o.im; }
  isOne() { return this.re === 1 && this.im === 0; }
  tex() {
    const { re, im } = this;
    if (im === 0) return String(re);
    const ai = Math.abs(im), ip = (ai === 1 ? '' : ai) + 'i';
    if (re === 0) return (im < 0 ? '-' : '') + ip;
    return re + (im < 0 ? '-' : '+') + ip;
  }
  /* жақшаға алу керек пе */
  ptex() {
    const simple = (this.im === 0 && this.re >= 0) || (this.re === 0 && this.im > 0);
    return simple ? this.tex() : '(' + this.tex() + ')';
  }
}

/* ---------- LaTeX көмекшілері ---------- */
const T = {
  /* ax^2+bx+c (бүтін немесе Fr коэффициенттер) */
  poly(coefs, v = 'x') {
    const n = coefs.length - 1; let s = '';
    coefs.forEach((c, i) => {
      c = Fr.of(c); if (c.n === 0) return;
      const p = n - i, neg = c.n < 0, a = neg ? c.neg() : c;
      let body;
      const vv = p === 0 ? '' : (p === 1 ? v : v + '^{' + p + '}');
      if (p > 0 && a.n === 1 && a.d === 1) body = vv; else body = a.tex() + vv;
      if (s === '') s = (neg ? '-' : '') + body; else s += (neg ? '-' : '+') + body;
    });
    return s === '' ? '0' : s;
  },
  sign(x) { return x < 0 ? '-' : '+'; },
  p(x) { /* санды жақшаға алу (теріс болса) */
    const s = x instanceof Fr ? x.tex() : String(x);
    return (x instanceof Fr ? x.n < 0 : x < 0) ? '(' + s + ')' : s;
  }
};

/* Бүтін санның толық квадрат түбірі (болмаса null) */
function isqrt(n) { if (n < 0) return null; const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; }

/* Блокты тіркеу */
function registerBlock(b) { window.BLOCKS.push(b); }
