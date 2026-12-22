const Wo = globalThis, Ar = Wo.ShadowRoot && (Wo.ShadyCSS === void 0 || Wo.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Tr = Symbol(), Da = /* @__PURE__ */ new WeakMap();
let ic = class {
  constructor(t, n, i) {
    if (this._$cssResult$ = !0, i !== Tr) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = n;
  }
  get styleSheet() {
    let t = this.o;
    const n = this.t;
    if (Ar && t === void 0) {
      const i = n !== void 0 && n.length === 1;
      i && (t = Da.get(n)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && Da.set(n, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const ts = (e) => new ic(typeof e == "string" ? e : e + "", void 0, Tr), Ce = (e, ...t) => {
  const n = e.length === 1 ? e[0] : t.reduce((i, o, s) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(o) + e[s + 1], e[0]);
  return new ic(n, e, Tr);
}, Jh = (e, t) => {
  if (Ar) e.adoptedStyleSheets = t.map((n) => n instanceof CSSStyleSheet ? n : n.styleSheet);
  else for (const n of t) {
    const i = document.createElement("style"), o = Wo.litNonce;
    o !== void 0 && i.setAttribute("nonce", o), i.textContent = n.cssText, e.appendChild(i);
  }
}, Ma = Ar ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let n = "";
  for (const i of t.cssRules) n += i.cssText;
  return ts(n);
})(e) : e;
const { is: Qh, defineProperty: Xh, getOwnPropertyDescriptor: eu, getOwnPropertyNames: tu, getOwnPropertySymbols: nu, getPrototypeOf: iu } = Object, ns = globalThis, Na = ns.trustedTypes, ou = Na ? Na.emptyScript : "", Rs = ns.reactiveElementPolyfillSupport, co = (e, t) => e, Ko = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? ou : null;
      break;
    case Object:
    case Array:
      e = e == null ? e : JSON.stringify(e);
  }
  return e;
}, fromAttribute(e, t) {
  let n = e;
  switch (t) {
    case Boolean:
      n = e !== null;
      break;
    case Number:
      n = e === null ? null : Number(e);
      break;
    case Object:
    case Array:
      try {
        n = JSON.parse(e);
      } catch {
        n = null;
      }
  }
  return n;
} }, Cr = (e, t) => !Qh(e, t), Pa = { attribute: !0, type: String, converter: Ko, reflect: !1, useDefault: !1, hasChanged: Cr };
Symbol.metadata ??= Symbol("metadata"), ns.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let Ai = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, n = Pa) {
    if (n.state && (n.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((n = Object.create(n)).wrapped = !0), this.elementProperties.set(t, n), !n.noAccessor) {
      const i = Symbol(), o = this.getPropertyDescriptor(t, i, n);
      o !== void 0 && Xh(this.prototype, t, o);
    }
  }
  static getPropertyDescriptor(t, n, i) {
    const { get: o, set: s } = eu(this.prototype, t) ?? { get() {
      return this[n];
    }, set(r) {
      this[n] = r;
    } };
    return { get: o, set(r) {
      const l = o == null ? void 0 : o.call(this);
      s == null || s.call(this, r), this.requestUpdate(t, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Pa;
  }
  static _$Ei() {
    if (this.hasOwnProperty(co("elementProperties"))) return;
    const t = iu(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(co("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(co("properties"))) {
      const n = this.properties, i = [...tu(n), ...nu(n)];
      for (const o of i) this.createProperty(o, n[o]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const n = litPropertyMetadata.get(t);
      if (n !== void 0) for (const [i, o] of n) this.elementProperties.set(i, o);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [n, i] of this.elementProperties) {
      const o = this._$Eu(n, i);
      o !== void 0 && this._$Eh.set(o, n);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const n = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const o of i) n.unshift(Ma(o));
    } else t !== void 0 && n.push(Ma(t));
    return n;
  }
  static _$Eu(t, n) {
    const i = n.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((n) => this.enableUpdating = n), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((n) => n(this));
  }
  addController(t) {
    var n;
    (this._$EO ??= /* @__PURE__ */ new Set()).add(t), this.renderRoot !== void 0 && this.isConnected && ((n = t.hostConnected) == null || n.call(t));
  }
  removeController(t) {
    var n;
    (n = this._$EO) == null || n.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), n = this.constructor.elementProperties;
    for (const i of n.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Jh(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((n) => {
      var i;
      return (i = n.hostConnected) == null ? void 0 : i.call(n);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((n) => {
      var i;
      return (i = n.hostDisconnected) == null ? void 0 : i.call(n);
    });
  }
  attributeChangedCallback(t, n, i) {
    this._$AK(t, i);
  }
  _$ET(t, n) {
    var s;
    const i = this.constructor.elementProperties.get(t), o = this.constructor._$Eu(t, i);
    if (o !== void 0 && i.reflect === !0) {
      const r = (((s = i.converter) == null ? void 0 : s.toAttribute) !== void 0 ? i.converter : Ko).toAttribute(n, i.type);
      this._$Em = t, r == null ? this.removeAttribute(o) : this.setAttribute(o, r), this._$Em = null;
    }
  }
  _$AK(t, n) {
    var s, r;
    const i = this.constructor, o = i._$Eh.get(t);
    if (o !== void 0 && this._$Em !== o) {
      const l = i.getPropertyOptions(o), h = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((s = l.converter) == null ? void 0 : s.fromAttribute) !== void 0 ? l.converter : Ko;
      this._$Em = o;
      const u = h.fromAttribute(n, l.type);
      this[o] = u ?? ((r = this._$Ej) == null ? void 0 : r.get(o)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(t, n, i, o = !1, s) {
    var r;
    if (t !== void 0) {
      const l = this.constructor;
      if (o === !1 && (s = this[t]), i ??= l.getPropertyOptions(t), !((i.hasChanged ?? Cr)(s, n) || i.useDefault && i.reflect && s === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(l._$Eu(t, i)))) return;
      this.C(t, n, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, n, { useDefault: i, reflect: o, wrapped: s }, r) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, r ?? n ?? this[t]), s !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (n = void 0), this._$AL.set(t, n)), o === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (n) {
      Promise.reject(n);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [s, r] of this._$Ep) this[s] = r;
        this._$Ep = void 0;
      }
      const o = this.constructor.elementProperties;
      if (o.size > 0) for (const [s, r] of o) {
        const { wrapped: l } = r, h = this[s];
        l !== !0 || this._$AL.has(s) || h === void 0 || this.C(s, void 0, r, h);
      }
    }
    let t = !1;
    const n = this._$AL;
    try {
      t = this.shouldUpdate(n), t ? (this.willUpdate(n), (i = this._$EO) == null || i.forEach((o) => {
        var s;
        return (s = o.hostUpdate) == null ? void 0 : s.call(o);
      }), this.update(n)) : this._$EM();
    } catch (o) {
      throw t = !1, this._$EM(), o;
    }
    t && this._$AE(n);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var n;
    (n = this._$EO) == null || n.forEach((i) => {
      var o;
      return (o = i.hostUpdated) == null ? void 0 : o.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq &&= this._$Eq.forEach((n) => this._$ET(n, this[n])), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
Ai.elementStyles = [], Ai.shadowRootOptions = { mode: "open" }, Ai[co("elementProperties")] = /* @__PURE__ */ new Map(), Ai[co("finalized")] = /* @__PURE__ */ new Map(), Rs == null || Rs({ ReactiveElement: Ai }), (ns.reactiveElementVersions ??= []).push("2.1.2");
const Er = globalThis, za = (e) => e, qo = Er.trustedTypes, Oa = qo ? qo.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, oc = "$lit$", yn = `lit$${Math.random().toFixed(9).slice(2)}$`, sc = "?" + yn, su = `<${sc}>`, Yn = document, go = () => Yn.createComment(""), mo = (e) => e === null || typeof e != "object" && typeof e != "function", Dr = Array.isArray, ru = (e) => Dr(e) || typeof (e == null ? void 0 : e[Symbol.iterator]) == "function", Is = `[ 	
\f\r]`, Qi = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Fa = /-->/g, Ha = />/g, Rn = RegExp(`>|${Is}(?:([^\\s"'>=/]+)(${Is}*=${Is}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), La = /'/g, Ra = /"/g, rc = /^(?:script|style|textarea|title)$/i, ac = (e) => (t, ...n) => ({ _$litType$: e, strings: t, values: n }), v = ac(1), Xi = ac(2), Zn = Symbol.for("lit-noChange"), A = Symbol.for("lit-nothing"), Ia = /* @__PURE__ */ new WeakMap(), Gn = Yn.createTreeWalker(Yn, 129);
function lc(e, t) {
  if (!Dr(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Oa !== void 0 ? Oa.createHTML(t) : t;
}
const au = (e, t) => {
  const n = e.length - 1, i = [];
  let o, s = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = Qi;
  for (let l = 0; l < n; l++) {
    const h = e[l];
    let u, g, p = -1, b = 0;
    for (; b < h.length && (r.lastIndex = b, g = r.exec(h), g !== null); ) b = r.lastIndex, r === Qi ? g[1] === "!--" ? r = Fa : g[1] !== void 0 ? r = Ha : g[2] !== void 0 ? (rc.test(g[2]) && (o = RegExp("</" + g[2], "g")), r = Rn) : g[3] !== void 0 && (r = Rn) : r === Rn ? g[0] === ">" ? (r = o ?? Qi, p = -1) : g[1] === void 0 ? p = -2 : (p = r.lastIndex - g[2].length, u = g[1], r = g[3] === void 0 ? Rn : g[3] === '"' ? Ra : La) : r === Ra || r === La ? r = Rn : r === Fa || r === Ha ? r = Qi : (r = Rn, o = void 0);
    const w = r === Rn && e[l + 1].startsWith("/>") ? " " : "";
    s += r === Qi ? h + su : p >= 0 ? (i.push(u), h.slice(0, p) + oc + h.slice(p) + yn + w) : h + yn + (p === -2 ? l : w);
  }
  return [lc(e, s + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class bo {
  constructor({ strings: t, _$litType$: n }, i) {
    let o;
    this.parts = [];
    let s = 0, r = 0;
    const l = t.length - 1, h = this.parts, [u, g] = au(t, n);
    if (this.el = bo.createElement(u, i), Gn.currentNode = this.el.content, n === 2 || n === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (o = Gn.nextNode()) !== null && h.length < l; ) {
      if (o.nodeType === 1) {
        if (o.hasAttributes()) for (const p of o.getAttributeNames()) if (p.endsWith(oc)) {
          const b = g[r++], w = o.getAttribute(p).split(yn), $ = /([.?@])?(.*)/.exec(b);
          h.push({ type: 1, index: s, name: $[2], strings: w, ctor: $[1] === "." ? cu : $[1] === "?" ? hu : $[1] === "@" ? uu : is }), o.removeAttribute(p);
        } else p.startsWith(yn) && (h.push({ type: 6, index: s }), o.removeAttribute(p));
        if (rc.test(o.tagName)) {
          const p = o.textContent.split(yn), b = p.length - 1;
          if (b > 0) {
            o.textContent = qo ? qo.emptyScript : "";
            for (let w = 0; w < b; w++) o.append(p[w], go()), Gn.nextNode(), h.push({ type: 2, index: ++s });
            o.append(p[b], go());
          }
        }
      } else if (o.nodeType === 8) if (o.data === sc) h.push({ type: 2, index: s });
      else {
        let p = -1;
        for (; (p = o.data.indexOf(yn, p + 1)) !== -1; ) h.push({ type: 7, index: s }), p += yn.length - 1;
      }
      s++;
    }
  }
  static createElement(t, n) {
    const i = Yn.createElement("template");
    return i.innerHTML = t, i;
  }
}
function Di(e, t, n = e, i) {
  var r, l;
  if (t === Zn) return t;
  let o = i !== void 0 ? (r = n._$Co) == null ? void 0 : r[i] : n._$Cl;
  const s = mo(t) ? void 0 : t._$litDirective$;
  return (o == null ? void 0 : o.constructor) !== s && ((l = o == null ? void 0 : o._$AO) == null || l.call(o, !1), s === void 0 ? o = void 0 : (o = new s(e), o._$AT(e, n, i)), i !== void 0 ? (n._$Co ??= [])[i] = o : n._$Cl = o), o !== void 0 && (t = Di(e, o._$AS(e, t.values), o, i)), t;
}
class lu {
  constructor(t, n) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = n;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: n }, parts: i } = this._$AD, o = ((t == null ? void 0 : t.creationScope) ?? Yn).importNode(n, !0);
    Gn.currentNode = o;
    let s = Gn.nextNode(), r = 0, l = 0, h = i[0];
    for (; h !== void 0; ) {
      if (r === h.index) {
        let u;
        h.type === 2 ? u = new Hi(s, s.nextSibling, this, t) : h.type === 1 ? u = new h.ctor(s, h.name, h.strings, this, t) : h.type === 6 && (u = new du(s, this, t)), this._$AV.push(u), h = i[++l];
      }
      r !== (h == null ? void 0 : h.index) && (s = Gn.nextNode(), r++);
    }
    return Gn.currentNode = Yn, o;
  }
  p(t) {
    let n = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, n), n += i.strings.length - 2) : i._$AI(t[n])), n++;
  }
}
class Hi {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, n, i, o) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t, this._$AB = n, this._$AM = i, this.options = o, this._$Cv = (o == null ? void 0 : o.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const n = this._$AM;
    return n !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = n.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, n = this) {
    t = Di(this, t, n), mo(t) ? t === A || t == null || t === "" ? (this._$AH !== A && this._$AR(), this._$AH = A) : t !== this._$AH && t !== Zn && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : ru(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== A && mo(this._$AH) ? this._$AA.nextSibling.data = t : this.T(Yn.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var s;
    const { values: n, _$litType$: i } = t, o = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = bo.createElement(lc(i.h, i.h[0]), this.options)), i);
    if (((s = this._$AH) == null ? void 0 : s._$AD) === o) this._$AH.p(n);
    else {
      const r = new lu(o, this), l = r.u(this.options);
      r.p(n), this.T(l), this._$AH = r;
    }
  }
  _$AC(t) {
    let n = Ia.get(t.strings);
    return n === void 0 && Ia.set(t.strings, n = new bo(t)), n;
  }
  k(t) {
    Dr(this._$AH) || (this._$AH = [], this._$AR());
    const n = this._$AH;
    let i, o = 0;
    for (const s of t) o === n.length ? n.push(i = new Hi(this.O(go()), this.O(go()), this, this.options)) : i = n[o], i._$AI(s), o++;
    o < n.length && (this._$AR(i && i._$AB.nextSibling, o), n.length = o);
  }
  _$AR(t = this._$AA.nextSibling, n) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, n); t !== this._$AB; ) {
      const o = za(t).nextSibling;
      za(t).remove(), t = o;
    }
  }
  setConnected(t) {
    var n;
    this._$AM === void 0 && (this._$Cv = t, (n = this._$AP) == null || n.call(this, t));
  }
}
class is {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, n, i, o, s) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t, this.name = n, this._$AM = o, this.options = s, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = A;
  }
  _$AI(t, n = this, i, o) {
    const s = this.strings;
    let r = !1;
    if (s === void 0) t = Di(this, t, n, 0), r = !mo(t) || t !== this._$AH && t !== Zn, r && (this._$AH = t);
    else {
      const l = t;
      let h, u;
      for (t = s[0], h = 0; h < s.length - 1; h++) u = Di(this, l[i + h], n, h), u === Zn && (u = this._$AH[h]), r ||= !mo(u) || u !== this._$AH[h], u === A ? t = A : t !== A && (t += (u ?? "") + s[h + 1]), this._$AH[h] = u;
    }
    r && !o && this.j(t);
  }
  j(t) {
    t === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class cu extends is {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === A ? void 0 : t;
  }
}
class hu extends is {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== A);
  }
}
class uu extends is {
  constructor(t, n, i, o, s) {
    super(t, n, i, o, s), this.type = 5;
  }
  _$AI(t, n = this) {
    if ((t = Di(this, t, n, 0) ?? A) === Zn) return;
    const i = this._$AH, o = t === A && i !== A || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, s = t !== A && (i === A || o);
    o && this.element.removeEventListener(this.name, this, i), s && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var n;
    typeof this._$AH == "function" ? this._$AH.call(((n = this.options) == null ? void 0 : n.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class du {
  constructor(t, n, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = n, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Di(this, t);
  }
}
const fu = { I: Hi }, js = Er.litHtmlPolyfillSupport;
js == null || js(bo, Hi), (Er.litHtmlVersions ??= []).push("3.3.2");
const pu = (e, t, n) => {
  const i = (n == null ? void 0 : n.renderBefore) ?? t;
  let o = i._$litPart$;
  if (o === void 0) {
    const s = (n == null ? void 0 : n.renderBefore) ?? null;
    i._$litPart$ = o = new Hi(t.insertBefore(go(), s), s, void 0, n ?? {});
  }
  return o._$AI(e), o;
};
const ho = globalThis;
let Te = class extends Ai {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const n = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = pu(n, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return Zn;
  }
};
var nc;
Te._$litElement$ = !0, Te.finalized = !0, (nc = ho.litElementHydrateSupport) == null || nc.call(ho, { LitElement: Te });
const Us = ho.litElementPolyfillSupport;
Us == null || Us({ LitElement: Te });
(ho.litElementVersions ??= []).push("4.2.2");
const Ve = (e) => (t, n) => {
  n !== void 0 ? n.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
const gu = { attribute: !0, type: String, converter: Ko, reflect: !1, hasChanged: Cr }, mu = (e = gu, t, n) => {
  const { kind: i, metadata: o } = n;
  let s = globalThis.litPropertyMetadata.get(o);
  if (s === void 0 && globalThis.litPropertyMetadata.set(o, s = /* @__PURE__ */ new Map()), i === "setter" && ((e = Object.create(e)).wrapped = !0), s.set(n.name, e), i === "accessor") {
    const { name: r } = n;
    return { set(l) {
      const h = t.get.call(this);
      t.set.call(this, l), this.requestUpdate(r, h, e, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(r, void 0, e, l), l;
    } };
  }
  if (i === "setter") {
    const { name: r } = n;
    return function(l) {
      const h = this[r];
      t.call(this, l), this.requestUpdate(r, h, e, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function M(e) {
  return (t, n) => typeof n == "object" ? mu(e, t, n) : ((i, o, s) => {
    const r = o.hasOwnProperty(s);
    return o.constructor.createProperty(s, i), r ? Object.getOwnPropertyDescriptor(o, s) : void 0;
  })(e, t, n);
}
function W(e) {
  return M({ ...e, state: !0, attribute: !1 });
}
const bu = (e, t, n) => (n.configurable = !0, n.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, n), n);
function Li(e, t) {
  return (n, i, o) => {
    const s = (r) => {
      var l;
      return ((l = r.renderRoot) == null ? void 0 : l.querySelector(e)) ?? null;
    };
    return bu(n, i, { get() {
      return s(this);
    } });
  };
}
const Ge = Ce`
  :host {
    color-scheme: light dark;

    --cb-action-heating: var(--cb-color-heat, var(--state-climate-heat-color, #d9603f));
    --cb-action-cooling: var(--cb-color-cool, var(--state-climate-cool-color, #2f7fcc));
    --cb-action-idle: var(--cb-color-idle, var(--state-inactive-color, #888888));
    --cb-action-unknown: var(--cb-color-unknown, var(--disabled-color, #bdbdbd));

    --cb-track-bg: var(--divider-color, light-dark(#e0e0e0, #3a3a3a));
    --cb-text-primary: var(--primary-text-color, light-dark(#212121, #ffffff));
    --cb-text-secondary: var(--secondary-text-color, light-dark(#727272, #b3b3b3));

    --cb-radius-card: 12px;
    --cb-radius-pill: 999px;
    --cb-gap-xs: 4px;
    --cb-gap-sm: 8px;
    --cb-gap-md: 12px;
    --cb-gap-lg: 16px;
  }
`;
function _u(e) {
  switch (e) {
    case "heating":
      return "var(--cb-action-heating)";
    case "cooling":
      return "var(--cb-action-cooling)";
    case "idle":
      return "var(--cb-action-idle)";
    default:
      return "var(--cb-action-unknown)";
  }
}
function vu(e) {
  return e === "heating" || e === "cooling" || e === "idle" ? e : "unknown";
}
const wu = 0.5, yu = 10, xu = 35;
function Et(e) {
  return `${at(e.low)}–${at(e.high)}°`;
}
function at(e) {
  const t = Math.round(e * 10) / 10;
  return Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1);
}
function Fo(e, t) {
  let n = t * wu;
  return n > 0 && (n = Math.max(0, Math.min(n, xu - e.high))), n < 0 && (n = Math.min(0, Math.max(n, yu - e.low))), { low: ja(e.low + n), high: ja(e.high + n) };
}
function ja(e) {
  return Math.round(e * 10) / 10;
}
function cc(e) {
  const { room: t, apparent: n, useApparent: i } = e, o = Number.isFinite(t) && Number.isFinite(n) && ur(n) !== ur(t);
  return i && Number.isFinite(n) ? {
    value: n,
    note: o ? `Feels like · room ${t.toFixed(1)}°` : "Feels like"
  } : { value: t, note: o ? `Feels like ${n.toFixed(1)}°` : "" };
}
function ur(e) {
  return Math.round(Number(e.toFixed(1)) * 10);
}
function hc(e, t) {
  if (![e, t.low, t.high].every(Number.isFinite)) return null;
  const n = ur(e);
  return n < Math.round(t.low * 10) ? "below" : n > Math.round(t.high * 10) ? "above" : "in";
}
const $u = {
  heating: "Heating",
  cooling: "Cooling",
  comfortable: "Comfortable",
  below: "A bit cool",
  above: "A bit warm"
};
function uc(e) {
  return e.doing ? { kind: "adjusting", text: e.doing } : e.enabled ? e.sensor === "offline" ? { kind: "sensor", text: "On hold: the room sensor is offline" } : e.sensor === "no-reading" ? { kind: "sensor", text: "On hold: no room temperature reading" } : e.sensor === "stand-in" ? { kind: "sensor", text: `Room sensor offline · ${Ua(e, !1).text}` } : Ua(e) : { kind: "paused", text: "Paused: not controlling this room" };
}
function Ua(e, t = !0) {
  if (!Number.isFinite(e.band.low) || !Number.isFinite(e.band.high))
    return { kind: "none", text: "Can't read this room's range" };
  const n = hc(e.temperature, e.band), i = e.action === "heating" ? "heating" : e.action === "cooling" ? "cooling" : e.action === "idle" ? n === "in" ? "comfortable" : n ?? "idle" : "none", o = $u[i];
  let s;
  if (e.overrideActive) {
    const l = e.scheduled === !0 && e.overrideEnds !== null && e.overrideEnds > e.now ? ` until ${e.formatTime(e.overrideEnds)}` : "";
    s = `${e.scheduled === !1 ? "set to" : "adjusted to"} ${Et(e.band)}${l}`;
  } else if (e.peak) {
    const l = ku(e), h = l !== null ? ` until ${e.formatTime(l)}` : "", u = t && e.peak.kind === "relaxed" ? " for a peak" : "";
    s = `${Et(e.band)}${u}${h}`;
  } else {
    const l = e.peakComing != null && e.nextChange !== null && e.peakComing < e.nextChange, h = e.scheduled === !0 && e.nextChange !== null && e.nextChange > e.now && !l ? ` until ${e.formatTime(e.nextChange)}` : "";
    s = `${Et(e.band)}${h}`;
  }
  const r = o ? `${o} · ${s}` : s.charAt(0).toUpperCase() + s.slice(1);
  return { kind: i, text: r };
}
function ku(e) {
  var n;
  const t = ((n = e.peak) == null ? void 0 : n.at) ?? null;
  return t === null || t <= e.now ? null : e.scheduled === !1 ? t : e.scheduled !== !0 ? null : e.nextChange === null ? t : e.nextChange <= e.now ? null : Math.min(t, e.nextChange);
}
function dc(e) {
  if (e)
    try {
      return new Intl.DateTimeFormat("en", { timeZone: e }), e;
    } catch {
      return;
    }
}
function $n(e, t, n) {
  var g, p, b;
  const i = new Date(e), o = dc(n), s = (g = t == null ? void 0 : t.locale) == null ? void 0 : g.time_format, r = (p = t == null ? void 0 : t.locale) == null ? void 0 : p.language;
  let l;
  if (s === "12") l = !0;
  else if (s === "24") l = !1;
  else {
    const w = new Intl.DateTimeFormat(s === "system" ? void 0 : r, {
      hour: "numeric"
    }).resolvedOptions().hourCycle;
    l = w === "h11" || w === "h12";
  }
  const h = {
    hourCycle: l ? "h12" : "h23",
    hour: l ? "numeric" : "2-digit",
    ...o ? { timeZone: o } : {}
  }, u = o ? Number(
    (b = new Intl.DateTimeFormat("en", { timeZone: o, minute: "numeric" }).formatToParts(i).find((w) => w.type === "minute")) == null ? void 0 : b.value
  ) : i.getMinutes();
  return (!l || u !== 0) && (h.minute = "2-digit"), new Intl.DateTimeFormat(r, h).format(i);
}
function Bs(e, t) {
  const n = /^(\d{1,2}):(\d{2})$/.exec(e);
  if (!n) return e;
  const i = Number(n[1]), o = Number(n[2]);
  return i > 23 || o > 59 ? e : $n(new Date(2e3, 0, 1, i, o).getTime(), t);
}
var Su = Object.defineProperty, Au = Object.getOwnPropertyDescriptor, Xn = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? Au(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && Su(t, n, o), o;
};
const dr = 15, fc = 28, Tu = fc - dr;
function Ws(e) {
  return Number.isNaN(e) || !Number.isFinite(e) ? 0 : (Math.max(dr, Math.min(fc, e)) - dr) / Tu * 100;
}
let an = class extends Te {
  constructor() {
    super(...arguments), this.low = NaN, this.high = NaN, this.room = NaN, this.roomLabel = "room", this.decorative = !1, this.action = "unknown";
  }
  render() {
    const e = vu(this.action), t = Number.isFinite(this.low), n = Number.isFinite(this.high), i = Number.isFinite(this.room), o = t ? Ws(this.low) : 0, s = n ? Ws(this.high) : 100, r = Math.min(o, s), l = Math.max(0, Math.abs(s - o)), h = i ? Ws(this.room) : 50, u = (w) => Number.isFinite(w) ? `${w.toFixed(1)}°` : "—", g = e === "heating" || e === "cooling" ? `, ${e}` : "", p = `Comfortable range ${u(this.low)} to ${u(this.high)}, ${this.roomLabel} ${u(this.room)}${g}`, b = t && n;
    return v`
      <div
        class="gauge ${e}"
        role=${this.decorative ? A : "img"}
        aria-label=${this.decorative ? A : p}
        aria-hidden=${this.decorative ? "true" : A}
        style="--lo: ${r}%; --hi: ${r + l}%"
      >
        <div class="bar">
          <div class="track"></div>
          ${b ? v`<div class="band" style="left: ${r}%; width: ${l}%"></div>` : A}
          ${i ? v`<div class="marker" style="left: ${h}%"></div>` : A}
        </div>
        <div class="limits">
          ${b ? v`<span class="low">${at(Math.min(this.low, this.high))}°</span>
                <span class="high">${at(Math.max(this.low, this.high))}°</span>` : A}
        </div>
      </div>
    `;
  }
};
an.styles = [
  Ge,
  Ce`
      :host {
        display: block;
        width: 100%;
        /* The limits' size; and the gauge's width is what's asked below. */
        font-size: 11px;
        container-type: inline-size;
      }
      .gauge {
        /* The action's colour as it is, where color mixing is missing (before
           Safari 16.2, Chrome 111 and Firefox 113, #113): set to it there,
           this property would make the band's background and the marker's
           border that read it invalid, and leave them unpainted. */
        --cb-gauge-color: var(--cb-gauge-base);
        --cb-gauge-base: var(--cb-action-unknown);
      }
      /* The action's colour, moved towards the text's: darker on a light
         card, lighter on a dark one, so it meets 3:1 against it (#22). */
      @supports (color: color-mix(in oklab, red, blue)) {
        .gauge {
          --cb-gauge-color: color-mix(in oklab, var(--cb-gauge-base) 70%, var(--cb-text-primary));
        }
      }
      .gauge.heating {
        --cb-gauge-base: var(--cb-action-heating);
      }
      .gauge.cooling {
        --cb-gauge-base: var(--cb-action-cooling);
      }
      /* The theme's idle grey, mixed as the others are, so it stands out
         from the track; unmixed, and faded, it didn't (#22). */
      .gauge.idle {
        --cb-gauge-base: var(--cb-action-idle);
      }
      .bar {
        position: relative;
        height: 24px;
        /* Printed as shown, not without its backgrounds. */
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      .track,
      .band {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
      }
      .track {
        left: 0;
        right: 0;
        height: 4px;
        border-radius: 2px;
        background: var(--cb-track-bg);
      }
      .band {
        height: 6px;
        border-radius: 3px;
        background: var(--cb-gauge-color);
      }
      /* Round at any width: its own box, not a stretched circle. */
      .marker {
        position: absolute;
        top: 50%;
        width: 9px;
        height: 9px;
        box-sizing: border-box;
        border-radius: 50%;
        border: 2.5px solid var(--cb-gauge-color);
        background: var(--ha-card-background, var(--card-background-color, #ffffff));
        transform: translate(-50%, -50%);
      }
      /* The band's limits, under its ends: the low one ending at the band's
         start, the high one starting at its end, so they never overlap, and
         kept within the gauge (each is at most 5ch, plus its 2px). The row
         is there, empty, when the band can't be read, so the gauge's height
         doesn't change. In HA's own font, inherited. */
      .limits {
        position: relative;
        height: 14px;
        line-height: 14px;
        color: var(--cb-text-secondary);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .limits span {
        position: absolute;
        top: 0;
      }
      .limits .low {
        left: min(max(var(--lo), 5ch + 2px), 100% - 5ch - 2px);
        transform: translateX(-100%);
        padding-right: 2px;
      }
      .limits .high {
        left: max(
          min(var(--hi), 100% - 5ch - 2px),
          min(max(var(--lo), 5ch + 2px), 100% - 5ch - 2px)
        );
        padding-left: 2px;
      }
      /* Too narrow for both: none, rather than either outside the gauge. */
      @container (width < 11ch) {
        .limits span {
          visibility: hidden;
        }
      }
      /* Windows contrast themes make backgrounds the Canvas colour, which
         would lose the track and band: draw them in the system's colours. */
      @media (forced-colors: active) {
        .track,
        .band,
        .marker {
          forced-color-adjust: none;
        }
        .track {
          background: GrayText;
        }
        .band {
          background: CanvasText;
        }
        .marker {
          border-color: CanvasText;
          background: Canvas;
        }
      }
    `
];
Xn([
  M({ type: Number })
], an.prototype, "low", 2);
Xn([
  M({ type: Number })
], an.prototype, "high", 2);
Xn([
  M({ type: Number })
], an.prototype, "room", 2);
Xn([
  M({ type: String })
], an.prototype, "roomLabel", 2);
Xn([
  M({ type: Boolean })
], an.prototype, "decorative", 2);
Xn([
  M({ type: String })
], an.prototype, "action", 2);
an = Xn([
  Ve("band-gauge")
], an);
function on(e, t) {
  return t !== null ? e.states[t] : void 0;
}
function Ho(e, t) {
  const n = on(e, t);
  if (!n) return NaN;
  const i = parseFloat(n.state);
  return Number.isFinite(i) ? i : NaN;
}
function pc(e, t) {
  const n = on(e, t.nextBandChange);
  if (!n) return { scheduled: null, nextChange: null };
  const i = n.attributes.scheduled, o = Date.parse(n.state);
  return {
    scheduled: typeof i == "boolean" ? i : null,
    nextChange: Number.isNaN(o) ? null : o
  };
}
function Ri(e, t) {
  var g, p, b, w, $, E, F;
  const n = Ho(e, t.roomTemperature), i = Ho(e, t.apparentTemperature), o = ((g = on(e, t.useApparentTemperature)) == null ? void 0 : g.state) === "on", s = Date.parse(((p = on(e, t.overrideEnds)) == null ? void 0 : p.state) ?? ""), r = (b = on(e, t.roomTemperature)) == null ? void 0 : b.attributes.source, l = r === "climate" || r === "fallback_sensor" ? r : null, h = ((w = on(e, t.roomSensorUnavailable)) == null ? void 0 : w.state) === "on" || l !== null, u = Number.isFinite(n) || Number.isFinite(i);
  return {
    enabled: (($ = on(e, t.enabled)) == null ? void 0 : $.state) !== "off",
    action: ((E = on(e, t.currentAction)) == null ? void 0 : E.state) ?? "unknown",
    room: n,
    apparent: i,
    useApparent: o,
    temperature: cc({ room: n, apparent: i, useApparent: o }).value,
    feelsLike: o && Number.isFinite(i),
    band: {
      low: Ho(e, t.effectiveLow),
      high: Ho(e, t.effectiveHigh)
    },
    overrideActive: ((F = on(e, t.overrideActive)) == null ? void 0 : F.state) === "on",
    overrideEnds: Number.isNaN(s) ? null : s,
    ...pc(e, t),
    sensor: h ? u ? "stand-in" : "offline" : u ? "ok" : "no-reading",
    standIn: l
  };
}
function Mr(e) {
  return e.enabled && (e.sensor === "ok" || e.sensor === "stand-in");
}
const vn = {
  adjusting: "mdi:timer-sand",
  paused: "mdi:pause-circle-outline",
  sensor: "mdi:alert-circle-outline",
  heating: "mdi:fire",
  cooling: "mdi:snowflake",
  comfortable: "mdi:check-circle-outline",
  below: "mdi:thermometer-low",
  above: "mdi:thermometer-high",
  idle: "mdi:minus-circle-outline",
  none: "mdi:thermometer"
}, Cu = {
  paused: vn.paused,
  sensor: vn.sensor,
  heating: vn.heating,
  cooling: vn.cooling,
  below: vn.below,
  above: vn.above,
  adjusted: "mdi:timer-outline"
};
function Eu(e) {
  if (!e.enabled) return ["paused"];
  const t = [];
  if (e.sensor !== "ok" && t.push("sensor"), !Mr(e)) return t;
  if (e.action === "heating" || e.action === "cooling")
    t.push(e.action);
  else {
    const n = hc(e.temperature, e.band);
    (n === "below" || n === "above") && t.push(n);
  }
  return e.overrideActive && e.scheduled !== !1 && t.push("adjusted"), t;
}
function Du(e) {
  const t = "Check its battery or connection.";
  if (!e.enabled)
    return e.sensor === "stand-in" || e.sensor === "offline" ? `The room sensor is offline. ${t}` : null;
  switch (e.sensor) {
    case "stand-in":
      return `Using ${e.standIn === "climate" ? "the air conditioner's own sensor" : e.standIn === "fallback_sensor" ? "the backup sensor" : "a stand-in reading"} until the room sensor reports again. ${t}`;
    case "offline":
      return "Heating and cooling here won't be adjusted while there's no room temperature reading. Check the room sensor's battery or connection.";
    case "no-reading":
      return "Heating and cooling here won't be adjusted while there's no room temperature reading.";
    default:
      return null;
  }
}
var Mu = Object.defineProperty, Nu = Object.getOwnPropertyDescriptor, Dt = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? Nu(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && Mu(t, n, o), o;
};
let lt = class extends Te {
  constructor() {
    super(...arguments), this.zoneName = "", this.temperature = NaN, this.feelsLike = !1, this.low = NaN, this.high = NaN, this.action = "unknown", this.statusKind = "none", this.statusText = "", this.badges = [], this.noExpand = !1, this.variant = "tile";
  }
  _onTap(e) {
    this.noExpand || e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " " || (e.preventDefault(), this.dispatchEvent(new CustomEvent("comfort-band-tile-tap", { bubbles: !0, composed: !0 })));
  }
  _renderTemperature() {
    return Number.isFinite(this.temperature) ? `${this.temperature.toFixed(1)}°` : "—";
  }
  render() {
    return this.variant === "mini" ? this._renderMini() : v`
      <div
        class="tile ${this.noExpand ? "no-expand" : ""}"
        role="${this.noExpand ? "group" : "button"}"
        tabindex="${this.noExpand ? -1 : 0}"
        @click=${this._onTap}
        @keydown=${this._onTap}
      >
        <div class="header">
          <div class="zone-name">${this.zoneName || "—"}</div>
        </div>
        <div class="body">
          <!-- The tile is named from what it shows, in order: "Bedroom feels
               like 18.6°. Heating · …". "feels like" and the full stop are for
               screen readers only. The gauge is decorative here: the status
               sentence gives the range, except for a paused room or one on
               hold, where it isn't being kept to. -->
          <div class="room-temp">
            ${this.feelsLike ? v`<span class="sr-only"> feels like </span>` : A}${this._renderTemperature()}<span class="sr-only">. </span>
          </div>
          <div class="gauge-wrap" aria-hidden="true">
            <band-gauge
              decorative
              .low=${this.low}
              .high=${this.high}
              .room=${this.temperature}
              .action=${this.action}
            ></band-gauge>
          </div>
        </div>
        ${this.statusText ? v`<div class="status ${this.statusKind}">
              <ha-icon icon=${vn[this.statusKind]} aria-hidden="true"></ha-icon>
              <span>${zu(this.statusText)}</span>
            </div>` : null}
      </div>
    `;
  }
  /** The chip's name for screen readers, and its tooltip: the zone, the
   *  temperature and the status sentence. The chip shows only the number. */
  _label() {
    const e = `${this.zoneName || "Zone"}${this.feelsLike ? ", feels like" : ""} ${this._renderTemperature()}`;
    return this.statusText ? `${e}. ${this.statusText}` : e;
  }
  _renderMini() {
    const e = this.badges.includes("heating") ? "heating" : this.badges.includes("cooling") ? "cooling" : null, t = e ? `--cb-mini-bg:${_u(e)}` : "", n = this._label();
    return v`
      <div
        class="mini ${this.noExpand ? "no-expand" : ""} ${e ? "tinted" : ""}"
        style=${t}
        role="${this.noExpand ? "group" : "button"}"
        tabindex="${this.noExpand ? -1 : 0}"
        aria-label=${n}
        title=${n}
        @click=${this._onTap}
        @keydown=${this._onTap}
      >
        ${this.badges.map(
      (i) => v`<ha-icon
              icon=${Cu[i]}
              data-badge=${i}
              aria-hidden="true"
            ></ha-icon>`
    )}
        <span class="value">${this._renderTemperature()}</span>
      </div>
    `;
  }
};
lt.styles = [
  Ge,
  Ce`
      :host {
        display: block;
      }
      :host([variant='mini']) {
        display: inline-block;
      }
      .tile {
        display: flex;
        flex-direction: column;
        gap: var(--cb-gap-sm);
        padding: var(--cb-gap-md);
        border-radius: var(--cb-radius-card);
        background: var(--ha-card-background, var(--card-background-color, #ffffff));
        box-shadow: var(--ha-card-box-shadow, none);
        cursor: pointer;
        transition: transform 0.12s ease;
      }
      .tile.no-expand {
        cursor: default;
      }
      .tile:not(.no-expand):hover {
        transform: translateY(-1px);
      }
      .tile:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      .mini {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 4px 10px;
        border-radius: var(--cb-radius-pill);
        background: var(
          --cb-mini-bg,
          var(--ha-card-background, var(--card-background-color, #ffffff))
        );
        color: var(--cb-mini-fg, var(--cb-text-primary));
        box-shadow: var(--ha-card-box-shadow, none);
        font-size: 18px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        cursor: pointer;
        transition: transform 0.12s ease;
      }
      .mini.no-expand {
        cursor: default;
      }
      /* WCAG 2.5.5: a touch target at least 44px each way, without making
         the chip any bigger on the floorplan. Only for a chip that opens:
         a compact one would just take taps from what's around it. */
      .mini:not(.no-expand)::before {
        content: '';
        position: absolute;
        left: 50%;
        top: 50%;
        width: max(100%, 44px);
        height: max(100%, 44px);
        transform: translate(-50%, -50%);
      }
      /* HA's icon fills with --icon-primary-color when a theme sets it; keep
         these the chip's own colour. */
      .mini ha-icon {
        --mdc-icon-size: 16px;
        --icon-primary-color: currentColor;
      }
      .mini.tinted {
        --cb-mini-fg: var(--cb-text-on-action, #ffffff);
      }
      .mini:not(.no-expand):hover {
        transform: translateY(-1px);
      }
      .mini:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--cb-gap-sm);
      }
      .zone-name {
        font-size: 14px;
        font-weight: 500;
        color: var(--cb-text-primary);
        font-family: var(--paper-font-body1_-_font-family, sans-serif);
      }
      /* The gauge sits beside the temperature while there's room for it at
         110 px, and wraps under it, at the tile's width, when there isn't: a
         tile under about 220 px, as two side by side on a phone (#3). Beside
         the temperature it shrank to 37 px on a 320 px phone. Not a container
         query: containment would size a tile placed at its own width (on a
         floorplan) to nothing. */
      .body {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--cb-gap-sm) var(--cb-gap-md);
      }
      .room-temp {
        font-size: 32px;
        font-weight: 300;
        color: var(--cb-text-primary);
        font-variant-numeric: tabular-nums;
        line-height: 1;
        min-width: 70px;
      }
      /* Read by screen readers, not shown. */
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .gauge-wrap {
        flex: 1 1 110px;
        min-width: 0;
      }
      .status {
        display: flex;
        align-items: center;
        gap: var(--cb-gap-xs);
        font-size: 13px;
        color: var(--cb-text-primary);
      }
      .status ha-icon {
        --mdc-icon-size: 18px;
        --icon-primary-color: currentColor;
        flex: none;
        color: var(--cb-text-secondary);
      }
      .status.heating ha-icon {
        color: var(--cb-action-heating);
      }
      .status.cooling ha-icon {
        color: var(--cb-action-cooling);
      }
      .status.sensor ha-icon {
        color: var(--warning-color, #ffa600);
      }
      /* A range stays on one line, not broken after its dash (#3). */
      .nowrap {
        white-space: nowrap;
      }
    `
];
Dt([
  M({ type: String })
], lt.prototype, "zoneName", 2);
Dt([
  M({ type: Number })
], lt.prototype, "temperature", 2);
Dt([
  M({ type: Boolean })
], lt.prototype, "feelsLike", 2);
Dt([
  M({ type: Number })
], lt.prototype, "low", 2);
Dt([
  M({ type: Number })
], lt.prototype, "high", 2);
Dt([
  M({ type: String })
], lt.prototype, "action", 2);
Dt([
  M({ type: String })
], lt.prototype, "statusKind", 2);
Dt([
  M({ type: String })
], lt.prototype, "statusText", 2);
Dt([
  M({ attribute: !1 })
], lt.prototype, "badges", 2);
Dt([
  M({ type: Boolean })
], lt.prototype, "noExpand", 2);
Dt([
  M({ type: String, reflect: !0 })
], lt.prototype, "variant", 2);
lt = Dt([
  Ve("comfort-band-tile")
], lt);
const Pu = /(-?\d+(?:\.\d+)?–-?\d+(?:\.\d+)?°)/;
function zu(e) {
  return e.split(Pu).map((t, n) => n % 2 === 1 ? v`<span class="nowrap">${t}</span>` : t);
}
const Ou = { CHILD: 2 }, gc = (e) => (...t) => ({ _$litDirective$: e, values: t });
let mc = class {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, n, i) {
    this._$Ct = t, this._$AM = n, this._$Ci = i;
  }
  _$AS(t, n) {
    return this.update(t, n);
  }
  update(t, n) {
    return this.render(...n);
  }
};
const { I: Fu } = fu, Ba = (e) => e, Wa = () => document.createComment(""), eo = (e, t, n) => {
  var s;
  const i = e._$AA.parentNode, o = t === void 0 ? e._$AB : t._$AA;
  if (n === void 0) {
    const r = i.insertBefore(Wa(), o), l = i.insertBefore(Wa(), o);
    n = new Fu(r, l, e, e.options);
  } else {
    const r = n._$AB.nextSibling, l = n._$AM, h = l !== e;
    if (h) {
      let u;
      (s = n._$AQ) == null || s.call(n, e), n._$AM = e, n._$AP !== void 0 && (u = e._$AU) !== l._$AU && n._$AP(u);
    }
    if (r !== o || h) {
      let u = n._$AA;
      for (; u !== r; ) {
        const g = Ba(u).nextSibling;
        Ba(i).insertBefore(u, o), u = g;
      }
    }
  }
  return n;
}, In = (e, t, n = e) => (e._$AI(t, n), e), Hu = {}, bc = (e, t = Hu) => e._$AH = t, Lu = (e) => e._$AH, Vs = (e) => {
  e._$AR(), e._$AA.remove();
};
const _c = gc(class extends mc {
  constructor() {
    super(...arguments), this.key = A;
  }
  render(e, t) {
    return this.key = e, t;
  }
  update(e, [t, n]) {
    return t !== this.key && (bc(e), this.key = t), n;
  }
}), os = "comfort_band", Ru = {
  effective_low: "effectiveLow",
  effective_high: "effectiveHigh",
  room_temperature: "roomTemperature",
  apparent_temperature: "apparentTemperature",
  override_ends: "overrideEnds",
  next_band_change: "nextBandChange",
  current_action: "currentAction",
  override_active: "overrideActive",
  room_sensor_unavailable: "roomSensorUnavailable",
  manual_low: "manualLow",
  manual_high: "manualHigh",
  override_hours: "overrideHours",
  deadband_below: "deadbandBelow",
  deadband_above: "deadbandAbove",
  min_cycle_minutes: "minCycleMinutes",
  cancel_override: "cancelOverride",
  enabled: "enabled",
  learning_enabled: "learningEnabled",
  use_apparent_temperature: "useApparentTemperature",
  cross_mode_min_minutes: "crossModeMinMinutes",
  lookahead_minutes: "lookaheadMinutes",
  passive_tolerance: "passiveTolerance",
  mpc_horizon_minutes: "mpcHorizonMinutes",
  band_ramp_minutes: "bandRampMinutes",
  peak_heat_offset: "peakHeatOffset",
  peak_cool_offset: "peakCoolOffset",
  peak_precondition_minutes: "peakPreconditionMinutes",
  mpc_enabled: "mpcEnabled",
  fan_control_enabled: "fanControlEnabled",
  peak_saving_enabled: "peakSavingEnabled",
  active_fan_mode: "activeFanMode",
  idle_fan_mode: "idleFanMode",
  schedule_assignment: "scheduleAssignment",
  mpc_ready: "mpcReady",
  thermal_slope: "thermalSlope",
  predicted_action: "predictedAction",
  mpc_action: "mpcAction",
  peak_saving: "peakSaving"
};
function Iu() {
  return {
    effectiveLow: null,
    effectiveHigh: null,
    roomTemperature: null,
    apparentTemperature: null,
    overrideEnds: null,
    nextBandChange: null,
    currentAction: null,
    overrideActive: null,
    roomSensorUnavailable: null,
    manualLow: null,
    manualHigh: null,
    overrideHours: null,
    deadbandBelow: null,
    deadbandAbove: null,
    minCycleMinutes: null,
    cancelOverride: null,
    enabled: null,
    learningEnabled: null,
    useApparentTemperature: null,
    crossModeMinMinutes: null,
    lookaheadMinutes: null,
    passiveTolerance: null,
    mpcHorizonMinutes: null,
    bandRampMinutes: null,
    peakHeatOffset: null,
    peakCoolOffset: null,
    peakPreconditionMinutes: null,
    mpcEnabled: null,
    fanControlEnabled: null,
    peakSavingEnabled: null,
    activeFanMode: null,
    idleFanMode: null,
    scheduleAssignment: null,
    mpcReady: null,
    thermalSlope: null,
    predictedAction: null,
    mpcAction: null,
    peakSaving: null,
    deviceId: null,
    deviceName: null
  };
}
function Nr(e, t) {
  for (const n of Object.values(e.devices))
    for (const [i, o] of n.identifiers)
      if (i === t[0] && o === t[1])
        return n;
  return null;
}
function vc(e, t) {
  return Object.values(e.entities).filter(
    (n) => n.device_id === t && n.platform === os
  );
}
function wc(e, t) {
  const n = Iu(), i = Nr(e, [os, `zone:${t}`]);
  if (i === null) return n;
  n.deviceId = i.id, n.deviceName = i.name_by_user ?? i.name;
  for (const o of vc(e, i.id)) {
    const s = o.translation_key;
    if (s === null) continue;
    const r = Ru[s];
    r !== void 0 && (n[r] = o.entity_id);
  }
  return n;
}
function Yo(e) {
  return Nr(e, [os, "profile_manager"]) !== null;
}
function Pr(e) {
  return e ? !(e.state === "unavailable" && e.attributes.default_profile === void 0) : !1;
}
function ss(e) {
  const t = Nr(e, [os, "profile_manager"]);
  if (t === null) return null;
  for (const n of vc(e, t.id))
    if (n.translation_key === "active_profile")
      return n.entity_id;
  return null;
}
function yc(e, t) {
  var i;
  return !e || !t ? null : ((i = e.states[t]) == null ? void 0 : i.attributes.humidity_sensor) ?? null;
}
function zr(e, t, n) {
  var r, l, h, u, g;
  const i = (r = t.name) == null ? void 0 : r.trim();
  if (i) return i;
  const o = n.deviceId !== null ? (l = e.devices[n.deviceId]) == null ? void 0 : l.area_id : null, s = o ? (g = (u = (h = e.areas) == null ? void 0 : h[o]) == null ? void 0 : u.name) == null ? void 0 : g.trim() : void 0;
  return s || (n.deviceName ?? t.zone);
}
const Ut = "comfort_band", ju = 3;
function Mi(e, t) {
  var i;
  if (t === ju) return `${e}: Connection lost`;
  const n = t;
  for (const o of [n == null ? void 0 : n.message, (i = n == null ? void 0 : n.error) == null ? void 0 : i.message])
    if (typeof o == "string" && o) return `${e}: ${o}`;
  return `${e}.`;
}
function Uu(e, t, n) {
  return e.connection.subscribeMessage(
    (i) => n(i.schedule),
    { type: "comfort_band/subscribe_schedule", ...t },
    { resubscribe: !1 }
  );
}
function Bu(e, t) {
  return e.callService(Ut, "set_schedule", { ...t });
}
function fr(e, t) {
  const n = { zone: t.zone };
  return t.low !== void 0 && (n.low = t.low), t.high !== void 0 && (n.high = t.high), t.hours !== void 0 && (n.hours = t.hours), t.until !== void 0 && (n.until = t.until), e.callService(Ut, "start_override", n);
}
function xc(e) {
  var t, n, i, o;
  return ((o = (i = (n = (t = e.services) == null ? void 0 : t[Ut]) == null ? void 0 : n.start_override) == null ? void 0 : i.fields) == null ? void 0 : o.until) !== void 0;
}
function Va(e, t) {
  const n = { zone: t.zone };
  return t.low !== void 0 && (n.low = t.low), t.high !== void 0 && (n.high = t.high), e.callService(Ut, "cancel_override", n);
}
function Ga(e) {
  var n, i, o;
  const t = (o = (i = (n = e.services) == null ? void 0 : n[Ut]) == null ? void 0 : i.cancel_override) == null ? void 0 : o.fields;
  return xc(e) && (t == null ? void 0 : t.low) !== void 0 && (t == null ? void 0 : t.high) !== void 0;
}
function Wu(e, t) {
  return e.callService(Ut, "set_profile", { ...t });
}
function Vu(e, t) {
  const n = { name: t.name };
  return t.description !== void 0 && (n.description = t.description), e.callService(Ut, "create_profile", n);
}
function Gu(e, t) {
  const n = { source: t.source, target: t.target };
  return t.description !== void 0 && (n.description = t.description), e.callService(Ut, "clone_profile", n);
}
function Ku(e, t) {
  return e.callService(Ut, "rename_profile", { old: t.old, new: t.new });
}
function qu(e, t) {
  return e.callService(Ut, "delete_profile", { name: t.name });
}
function Yu(e, t) {
  return e.callService(Ut, "record_feedback", { zone: t.zone, label: t.label });
}
const $c = {
  basic: "Basic control",
  learning: "Learning",
  predictive: "Predictive control"
}, Zu = {
  heating: "Heat",
  cooling: "Cool",
  idle: "Stay idle",
  unknown: "Nothing"
};
function gt(e, t, n) {
  const i = t[n];
  return typeof i == "string" ? e.states[i] : void 0;
}
function Ci(e, t, n) {
  var o;
  if (typeof t[n] != "string") return "missing";
  const i = (o = gt(e, t, n)) == null ? void 0 : o.state;
  return i === "on" || i === "off" ? i : "unknown";
}
function Gs(e) {
  return e === "heating" || e === "cooling" || e === "idle" || e === "unknown" ? e : null;
}
function Ju(e, t) {
  return t.some((n) => typeof e[n] == "string");
}
const Ka = [
  ["v0.4", ["learningEnabled", "useApparentTemperature", "apparentTemperature"]],
  ["v0.5", ["crossModeMinMinutes"]],
  ["v0.6", ["predictedAction", "thermalSlope", "lookaheadMinutes"]],
  ["v0.7", ["passiveTolerance"]],
  ["v0.8", ["mpcEnabled", "mpcReady", "mpcAction", "mpcHorizonMinutes"]],
  ["v0.10", ["bandRampMinutes"]],
  ["v0.13", ["fanControlEnabled", "activeFanMode", "idleFanMode"]],
  ["v0.14", ["scheduleAssignment"]],
  ["v0.16", ["roomSensorUnavailable"]],
  ["v0.23", ["nextBandChange"]],
  [
    "v0.24",
    [
      "peakSaving",
      "peakSavingEnabled",
      "peakHeatOffset",
      "peakCoolOffset",
      "peakPreconditionMinutes"
    ]
  ]
];
function uo(e, t) {
  const n = Ka.findIndex(([i]) => i === t);
  return Ka.slice(n).some(([, i]) => Ju(e, i));
}
function Qu(e, t) {
  const n = gt(e, t, "roomTemperature");
  if (!n) return null;
  const i = n.attributes.source;
  return i === "primary" || i === "fallback_sensor" || i === "climate" ? i : i === "none" ? "none" : i === void 0 && n.state !== "unavailable" ? Number.isFinite(Number.parseFloat(n.state)) ? "primary" : "none" : null;
}
function Xu(e, t) {
  const n = gt(e, t, "peakSaving");
  return n && ["off", "no_signal", "waiting", "preconditioning", "active", "override"].includes(n.state) ? n.state === "active" : Ci(e, t, "peakSavingEnabled") === "off" ? !1 : uo(t, "v0.24") ? null : !1;
}
function kc(e, t) {
  var u, g, p;
  const n = Qu(e, t), i = Ci(e, t, "mpcReady"), o = Ci(e, t, "enabled"), s = {
    paused: o === "on" ? !1 : o === "off" ? !0 : null,
    noReading: n === "none",
    controller: null,
    reason: null,
    decision: Gs((u = gt(e, t, "currentAction")) == null ? void 0 : u.state),
    learning: Gs((g = gt(e, t, "predictedAction")) == null ? void 0 : g.state),
    predictive: i === "on" ? Gs((p = gt(e, t, "mpcAction")) == null ? void 0 : p.state) : i === "off" ? "not-ready" : null
  };
  if (n === null) return s;
  if (n === "fallback_sensor" || n === "climate")
    return { ...s, controller: "basic", reason: "stand-in" };
  const r = Xu(e, t);
  if (r === null) return s;
  if (r) return { ...s, controller: "basic", reason: "peak" };
  const l = Ci(e, t, "learningEnabled");
  if (l === "unknown") return s;
  if (l === "missing")
    return uo(t, "v0.4") ? s : { ...s, controller: "basic", reason: "no-learning" };
  if (l === "off") return { ...s, controller: "basic", reason: "learning-off" };
  if (!uo(t, "v0.6")) return s;
  const h = Ci(e, t, "mpcEnabled");
  return h === "unknown" ? s : h === "missing" ? uo(t, "v0.8") ? s : { ...s, controller: "learning" } : h === "off" ? { ...s, controller: "learning" } : i === "on" ? { ...s, controller: "predictive" } : i === "off" ? { ...s, controller: "learning", reason: "not-ready" } : s;
}
function ed(e) {
  return e.paused === !0 ? "Paused" : e.noReading ? "On hold" : e.controller ? `${$c[e.controller]} deciding` : "";
}
function Ue(e) {
  return typeof e == "number" && Number.isFinite(e) ? e : null;
}
function Sc(e) {
  const t = Math.abs(e);
  return t < 0.1 ? "under 0.1°" : `about ${at(t)}°`;
}
function td(e) {
  if (e < 90) {
    const t = Math.max(1, Math.round(e));
    return `${t} minute${t === 1 ? "" : "s"}`;
  }
  return `about ${Math.round(e / 60)} hours`;
}
function qa(e, t, n) {
  const i = e === "heat" ? "heating" : "cooling";
  return n === "rejected" ? {
    value: "Not known",
    source: `The latest ${i} run’s readings didn’t show the room ${e === "heat" ? "warming" : "cooling"}, so they were set aside.`,
    known: !1
  } : t === null ? {
    value: "Not learned yet",
    source: `Not enough recent ${i} to learn from.`,
    known: !1
  } : {
    value: Math.abs(t) < 0.05 ? "Holds it steady" : `${t > 0 ? "Warms it" : "Cools it"} ${Sc(t)} an hour`,
    source: n === "previous" ? `From an earlier ${i} run, as the latest is too short to tell.` : `From the latest ${i} run.`,
    known: !0
  };
}
function Ac(e, t) {
  if (typeof t.thermalSlope != "string") return null;
  const n = gt(e, t, "thermalSlope");
  if (!n || n.state === "unavailable") return "unavailable";
  const i = n.attributes, o = Ue(i.idle_slope), s = Ue(i.idle_slope_cached_age_min);
  let r;
  o === null ? r = {
    value: "Not learned yet",
    source: "Not enough recent readings while idle to learn from.",
    known: !1
  } : r = {
    value: Math.abs(o) < 0.05 ? "Holds steady" : `${o > 0 ? "Warms" : "Cools"} ${Sc(o)} an hour`,
    source: i.idle_slope_source === "cached" ? `From earlier readings${s !== null ? `, ${td(s)} old` : ""}.` : "From the latest readings while idle.",
    known: !0
  };
  const l = Ue(i.recovery_slope_heat), h = Ue(i.recovery_slope_cool), u = typeof i.last_updated == "string" ? Date.parse(i.last_updated) : NaN;
  return {
    idle: r,
    heat: qa("heat", l, i.method_recovery_heat),
    cool: qa("cool", h, i.method_recovery_cool),
    details: [
      {
        name: "On its own",
        perHour: o,
        samples: Ue(i.sample_count_idle),
        spread: Ue(i.std_dev_idle),
        method: typeof i.method_idle == "string" ? i.method_idle : null
      },
      {
        name: "Heating",
        perHour: l,
        samples: Ue(i.sample_count_recovery_heat),
        spread: Ue(i.std_dev_recovery_heat),
        method: typeof i.method_recovery_heat == "string" ? i.method_recovery_heat : null
      },
      {
        name: "Cooling",
        perHour: h,
        samples: Ue(i.sample_count_recovery_cool),
        spread: Ue(i.std_dev_recovery_cool),
        method: typeof i.method_recovery_cool == "string" ? i.method_recovery_cool : null
      }
    ],
    windowMinutes: Ue(i.window_minutes),
    sampleCount: Ue(i.sample_count),
    updated: Number.isFinite(u) ? u : null
  };
}
function nd(e, t) {
  const n = Ci(e, t, "mpcReady");
  if (n === "missing") return null;
  const i = "Ready to plan";
  if (n === "unknown")
    return { title: i, value: "Can’t tell", desc: "Its readiness can’t be read right now." };
  if (n === "on")
    return {
      title: i,
      value: "Yes",
      desc: "It has learned how this room drifts on its own and how fast heating or cooling moves it."
    };
  const o = Ac(e, t), s = o === "unavailable" ? null : o, r = [];
  return s && !s.idle.known && r.push("how this room drifts on its own"), s && !s.heat.known && !s.cool.known && r.push("how fast heating or cooling moves it"), {
    title: i,
    value: "Not yet",
    desc: r.length ? `Still to learn: ${r.join(", and ")}.` : "It’s still learning how this room warms and cools."
  };
}
function id(e, t) {
  var i;
  if (typeof t != "string" || !t) return null;
  const n = (i = e.states[t]) == null ? void 0 : i.attributes.friendly_name;
  return typeof n == "string" && n ? n : t;
}
const Ya = "Set under Settings → Devices & Services → Comfort Band → Configure.";
function od(e, t) {
  const n = gt(e, t, "roomTemperature");
  if (!n) return null;
  const i = "Room reading", o = id(e, n.attributes.fallback_temp_sensor), s = n.attributes.fallback_to_climate === !0, r = [o, s ? "the unit’s own reading" : null].filter(Boolean), l = `${r[0]} stands in if it has a reading${r.length > 1 ? `, otherwise ${r[1]} if it has one` : ""}`;
  switch (n.attributes.source) {
    case "primary":
      return {
        title: i,
        value: "Its own sensor",
        desc: r.length ? `If that goes offline for 5 minutes, ${l}. ${Ya}` : `If that goes offline, control is on hold until it’s back. ${Ya}`
      };
    case "fallback_sensor":
      return {
        title: i,
        value: `Stand-in: ${o ?? "the stand-in sensor"}`,
        desc: "Its own sensor is offline. Basic control decides until it’s back."
      };
    case "climate":
      return {
        title: i,
        value: "Stand-in: the unit’s own reading",
        desc: "Its own sensor is offline. Basic control decides until it’s back."
      };
    case "none":
      return {
        title: i,
        value: "None right now",
        desc: r.length ? `Its own sensor has no reading, so control is on hold. A stand-in is used only once its own sensor has been offline for 5 minutes, and only while it has a reading: ${r.join(", otherwise ")}.` : "Its own sensor has no reading and no stand-in is set up, so control is on hold."
      };
    default:
      return null;
  }
}
function _o(e, t, n, i) {
  var $;
  const o = dc(i), s = $n(e, n, o), r = ($ = n == null ? void 0 : n.locale) == null ? void 0 : $.language, l = r != null && r.startsWith("en") ? r : "en", h = (E) => {
    if (!o) {
      const k = new Date(E);
      return [k.getFullYear(), k.getMonth(), k.getDate()];
    }
    const F = new Intl.DateTimeFormat("en-US", {
      timeZone: o,
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }).formatToParts(E), H = (k) => {
      var j;
      return Number((j = F.find((T) => T.type === k)) == null ? void 0 : j.value);
    };
    return [H("year"), H("month") - 1, H("day")];
  }, u = (E) => {
    const [F, H, k] = h(E);
    return Date.UTC(F, H, k);
  }, g = Math.round((u(e) - u(t)) / 864e5), p = o ? { timeZone: o } : {};
  if (g === 0) return s;
  if (g === 1) return `tomorrow ${s}`;
  if (g === -1) return `yesterday ${s}`;
  if (Math.abs(g) < 7)
    return `${new Intl.DateTimeFormat(l, { weekday: "short", ...p }).format(e)} ${s}`;
  const b = h(e)[0] === h(t)[0];
  return `${new Intl.DateTimeFormat(l, {
    day: "numeric",
    month: "short",
    ...b ? {} : { year: "numeric" },
    ...p
  }).format(e)}, ${s}`;
}
function Ks(e, t, n) {
  const i = typeof e == "string" ? Date.parse(e) : NaN;
  return Number.isFinite(i) ? _o(i, t, n) : null;
}
function Tc(e, t) {
  const n = [];
  return e !== null && Math.abs(e) >= 0.05 && n.push(`the bottom ${e < 0 ? "down" : "up"} ${at(Math.abs(e))}°`), t !== null && Math.abs(t) >= 0.05 && n.push(`the top ${t > 0 ? "up" : "down"} ${at(Math.abs(t))}°`), n.join(", ");
}
function $o(e, t) {
  const n = gt(e, t, "peakSaving");
  if (!n) return null;
  const i = n.attributes;
  if (!Tc(Ue(i.low_adjustment), Ue(i.high_adjustment))) return null;
  const o = (s) => {
    const r = typeof s == "string" ? Date.parse(s) : NaN;
    return Number.isFinite(r) ? r : null;
  };
  return n.state === "active" ? { kind: "relaxed", at: o(i.ends) } : n.state === "preconditioning" ? { kind: "ahead", at: o(i.next_start) } : null;
}
function sd(e, t, n) {
  var o;
  if (((o = $o(e, t)) == null ? void 0 : o.kind) !== "relaxed") return n;
  const i = gt(e, t, "peakSaving").attributes;
  return {
    low: n.low - (Ue(i.low_adjustment) ?? 0),
    high: n.high - (Ue(i.high_adjustment) ?? 0)
  };
}
function Cc(e, t) {
  const n = gt(e, t, "peakSaving");
  if (!n || $o(e, t) || n.state !== "waiting" && n.state !== "preconditioning") return null;
  const i = typeof n.attributes.next_start == "string" ? Date.parse(n.attributes.next_start) : NaN;
  if (!Number.isFinite(i)) return null;
  const o = (r) => {
    var u;
    const l = (u = gt(e, t, r)) == null ? void 0 : u.state, h = l === void 0 || l.trim() === "" ? NaN : Number(l);
    return Number.isFinite(h) ? h : null;
  };
  if (o("peakHeatOffset") === 0 && o("peakCoolOffset") === 0) return null;
  if (n.state === "preconditioning") return -1 / 0;
  const s = o("peakPreconditionMinutes");
  return s === null ? -1 / 0 : i - s * 6e4;
}
function rd(e, t, n) {
  const i = gt(e, t, "peakSaving");
  if (!i) return null;
  const o = i.attributes, s = "Right now", r = Tc(Ue(o.low_adjustment), Ue(o.high_adjustment));
  switch (i.state) {
    case "off":
      return o.peak_entity ? { title: s, value: "Off", desc: "Peak saving is switched off." } : {
        title: s,
        value: "Off",
        desc: "No peak entity is chosen. Choose one under Settings → Devices & Services → Comfort Band → Configure."
      };
    case "no_signal":
      return {
        title: s,
        value: "No peak signal",
        desc: "The peak entity can’t be read, so it counts as no peak."
      };
    case "waiting": {
      const l = Ks(o.next_start, n, e);
      return {
        title: s,
        value: "No peak now",
        desc: l ? `The next one is announced for ${l}.` : "None is announced yet."
      };
    }
    case "preconditioning": {
      const l = Ks(o.next_start, n, e), h = o.precondition === "heating";
      return {
        title: s,
        value: h ? "Warming ahead" : "Cooling ahead",
        desc: `Getting the room ready for the next peak${l ? `, starting ${l}` : ""}${r ? `: ${r}` : ""}.`
      };
    }
    case "active": {
      const l = Ks(o.ends, n, e);
      return {
        title: s,
        value: "Peak on",
        desc: [
          l ? `Until ${l}.` : "",
          r ? `The range is relaxed: ${r}.` : "",
          "Basic control decides meanwhile."
        ].filter(Boolean).join(" ")
      };
    }
    case "override":
      return {
        title: s,
        value: "Standing aside",
        desc: "An adjustment is in force, so peak saving stands aside."
      };
    default:
      return { title: s, value: "Can’t tell", desc: "Its status can’t be read right now." };
  }
}
var ad = Object.defineProperty, ld = Object.getOwnPropertyDescriptor, Bt = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? ld(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && ad(t, n, o), o;
};
const Za = [
  { label: "too_cold", text: "Too cool" },
  { label: "just_right", text: "Just right" },
  { label: "too_hot", text: "Too warm" }
], xi = {
  adjust: (e) => `Couldn’t adjust ${e ?? "the room"}. Try again.`,
  retime: (e) => `Couldn’t change how long the adjustment${e ? ` in ${e}` : ""} lasts. Try again.`,
  back: "Couldn’t go back to the schedule. Try again.",
  end: "Couldn’t end the adjustment. Try again.",
  // Undo isn't offered again after a refusal: nothing to try again.
  undo: "Couldn’t undo the change.",
  feedback: (e) => `${e}: not sent. Try again.`
}, cd = 1500, hd = 1500, qs = 3;
let bt = class extends Te {
  constructor() {
    super(...arguments), this.zone = "", this._feedbackConfirmed = null, this._feedbackFailed = null, this._feedbackTimer = null, this._feedbackSeq = 0, this._length = null, this._pickedNext = null, this._burst = null, this._burstTimer = null, this._busy = null, this._undo = null, this._undoWait = null, this._undoTick = null, this._onStep = (e) => {
      if (this._busy) return;
      let t = this._burst;
      if (!t) {
        const o = this._bandInForce();
        if (!o || !this.entities) return;
        t = { zone: this.zone, entities: this.entities, base: o, steps: 0, picked: !1 };
      }
      const n = Fo(t.base, t.steps), i = Fo(t.base, t.steps + e);
      i.low === n.low && i.high === n.high || (this._dropUndo(), this._burst = { ...t, steps: t.steps + e }, this._burstTimer !== null && clearTimeout(this._burstTimer), this._burstTimer = setTimeout(() => this._commitBurst(), hd));
    }, this._onPickLength = (e) => {
      var n, i;
      if (this._busy) return;
      const t = { length: this._length, pickedNext: this._pickedNext };
      if (this._length = e, this._pickedNext = e === "next" ? this._nextChange() : null, this._burst) {
        this._burst = { ...this._burst, picked: !0, before: this._burst.before ?? t };
        return;
      }
      ((i = this._stateOf(((n = this.entities) == null ? void 0 : n.overrideActive) ?? null)) == null ? void 0 : i.state) === "on" && this._dropUndo(), this._retime(e, t);
    }, this._onBackToSchedule = () => {
      var o, s;
      if (this._busy || !this.hass || !this.zone || ((s = this._stateOf(((o = this.entities) == null ? void 0 : o.overrideActive) ?? null)) == null ? void 0 : s.state) !== "on") return;
      const e = this.hass, t = this.zone;
      this._dropBurst(), this._dropUndo();
      const n = this._undoFrom(), i = this._schedule().scheduled === !0;
      this._run(
        i ? "Going back to the schedule" : "Ending the adjustment",
        i ? xi.back : xi.end,
        () => Va(e, { zone: t }),
        void 0,
        // It ends the adjustment and keeps the band.
        n ? {
          before: n,
          key: this._undoKey(),
          expect: { active: !1, low: n.low, high: n.high }
        } : void 0
      );
    }, this._onUndo = () => {
      const e = this._undo;
      if (!(e != null && e.shown) || !this.hass || !this.zone) return;
      const t = Lo(e.before, e.shown) ?? "end", n = this.hass, i = this.zone, { before: o } = e, { doing: s } = this._undoWords(o, t);
      this._dropUndo(), this._run(
        s,
        xi.undo,
        () => t === "restore" ? fr(n, {
          zone: i,
          low: o.low,
          high: o.high,
          until: new Date(o.ends).toISOString()
        }) : Va(n, { zone: i, low: o.low, high: o.high })
      );
    }, this._onFeedbackTap = async (e) => {
      var i, o;
      if (!this.hass || !this.zone) return;
      const t = ++this._feedbackSeq;
      let n = !0;
      try {
        await Yu(this.hass, { zone: this.zone, label: e });
      } catch {
        n = !1;
        const s = ((i = Za.find((r) => r.label === e)) == null ? void 0 : i.text) ?? e;
        (o = this.announce) == null || o.call(this, xi.feedback(s));
      }
      t === this._feedbackSeq && (this._feedbackConfirmed = n ? e : null, this._feedbackFailed = n ? null : e, this._feedbackTimer !== null && clearTimeout(this._feedbackTimer), this._feedbackTimer = setTimeout(() => {
        this._feedbackConfirmed = null, this._feedbackFailed = null, this._feedbackTimer = null;
      }, cd));
    };
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._feedbackTimer !== null && (clearTimeout(this._feedbackTimer), this._feedbackTimer = null), this._feedbackConfirmed = null, this._feedbackFailed = null, this._commitBurst(), this._dropUndo();
  }
  /** Sends taps held for another room to theirs (#52), and keeps Undo
   *  only while it would put back what its change replaced (#25). */
  willUpdate(e) {
    this._burst && this._burst.zone !== this.zone && this._commitBurst(), (e.has("hass") || e.has("zone") || e.has("entities")) && this._checkUndo();
  }
  /** Keeps Undo only while it would put back what the change it undoes
   *  replaced, and nothing has changed since. */
  _checkUndo() {
    const e = this._undo;
    if (!e) return;
    const t = this._adjustment();
    e.key !== this._undoKey() || !t ? this._dropUndo() : e.shown === null ? Ja(e, t) ? this._armUndo({ ...e, shown: t }) : Vo(e.before, t) || this._dropUndo() : (!Vo(e.shown, t) || Lo(e.before, t) === null) && this._dropUndo();
  }
  /** Offers Undo for a change HA shows, and looks again when an earlier end
   *  it would put back gets too near to. None where it would change nothing
   *  already: Back to schedule in an adjustment's last seconds. */
  _armUndo(e) {
    if (this._clearUndoTimers(), Lo(e.before, e.shown) === null) {
      this._undo = null;
      return;
    }
    this._undo = e;
    const { before: t } = e;
    Dc(t) && (this._undoTick = setTimeout(
      () => {
        this._undoTick = null, this._checkUndo(), this.requestUpdate();
      },
      t.ends - Ec - Date.now() + 1
    ));
  }
  /** After a change made here goes through: Undo for it, at once where HA
   *  already shows it (its state can come first), else once it does. */
  _offerUndo(e) {
    const t = this._adjustment();
    t && Ja(e, t) ? this._armUndo({ ...e, shown: t }) : t && Vo(e.before, t) && (this._clearUndoTimers(), this._undo = { ...e, shown: null }, this._undoWait = setTimeout(() => {
      var n;
      this._undoWait = null, ((n = this._undo) == null ? void 0 : n.shown) === null && (this._undo = null);
    }, ud));
  }
  _dropUndo() {
    this._clearUndoTimers(), this._undo = null;
  }
  _clearUndoTimers() {
    this._undoWait !== null && clearTimeout(this._undoWait), this._undoTick !== null && clearTimeout(this._undoTick), this._undoWait = null, this._undoTick = null;
  }
  get _stateOf() {
    var t;
    const e = ((t = this.hass) == null ? void 0 : t.states) ?? {};
    return (n) => n !== null ? e[n] : void 0;
  }
  _numericState(e) {
    const t = this._stateOf(e);
    if (!t) return NaN;
    const n = parseFloat(t.state);
    return Number.isFinite(n) ? n : NaN;
  }
  /** The band Warmer and Cooler move, to the tenth, or null when it can't
   *  be read: the band in force, without a peak's relaxing (#69). A
   *  tap starts an adjustment, which can outlast the peak, and peak saving
   *  stands aside while it runs: from the relaxed band, the peak's wider
   *  range would stay in force for all of it. Taken when the first tap of a
   *  burst is made. */
  _bandInForce() {
    var i, o;
    const e = this._numericState(((i = this.entities) == null ? void 0 : i.effectiveLow) ?? null), t = this._numericState(((o = this.entities) == null ? void 0 : o.effectiveHigh) ?? null);
    if (!Number.isFinite(e) || !Number.isFinite(t) || !this.hass || !this.entities)
      return null;
    const n = sd(this.hass, this.entities, { low: e, high: t });
    return { low: Math.round(n.low * 10) / 10, high: Math.round(n.high * 10) / 10 };
  }
  /** The room's adjustment as HA shows it, or null where its manual band,
   *  whether one runs, or a running one's end can't be read: one re-timed
   *  elsewhere couldn't be told from it (#25 review). */
  _adjustment() {
    var s, r, l, h, u, g;
    const e = this._numericState(((s = this.entities) == null ? void 0 : s.manualLow) ?? null), t = this._numericState(((r = this.entities) == null ? void 0 : r.manualHigh) ?? null);
    if (!Number.isFinite(e) || !Number.isFinite(t)) return null;
    const n = (h = this._stateOf(((l = this.entities) == null ? void 0 : l.overrideActive) ?? null)) == null ? void 0 : h.state;
    if (n !== "on" && n !== "off") return null;
    const i = n === "on", o = Date.parse(((g = this._stateOf(((u = this.entities) == null ? void 0 : u.overrideEnds) ?? null)) == null ? void 0 : g.state) ?? "");
    return i && !Number.isFinite(o) ? null : { active: i, ends: i ? o : null, low: e, high: t };
  }
  /** What Undo would put back of the adjustment in force, where the
   *  integration can (v0.25.0+); null where it can't. */
  _undoFrom() {
    return !this.hass || !Ga(this.hass) ? null : this._adjustment();
  }
  /** The room and the entity ids Undo reads, which it's for alone. */
  _undoKey() {
    const e = this.entities;
    return [
      this.zone,
      e == null ? void 0 : e.manualLow,
      e == null ? void 0 : e.manualHigh,
      e == null ? void 0 : e.overrideActive,
      e == null ? void 0 : e.overrideEnds,
      e == null ? void 0 : e.nextBandChange
    ].join("|");
  }
  _schedule(e = this.entities) {
    return !this.hass || !e ? { scheduled: null, nextChange: null } : pc(this.hass, e);
  }
  /** The schedule's next change (ms) in the room of `entities`, where an
   *  adjustment can last until it: integration v0.25.0+, a schedule setting
   *  the range, and its next change ahead. Null otherwise. */
  _nextChange(e = this.entities, t = Date.now()) {
    if (!this.hass || !xc(this.hass)) return null;
    const { scheduled: n, nextChange: i } = this._schedule(e);
    return n === !0 && i !== null && i > t ? i : null;
  }
  /** The length in force: the one picked here, else three hours. A picked
   *  "Until" is for the change it named: once that's passed, or while HA
   *  names another, three hours. */
  _hours(e = this.entities) {
    const t = this._length ?? qs;
    if (t !== "next") return t;
    const n = this._nextChange(e);
    return n !== null && n === this._pickedNext ? "next" : qs;
  }
  /** Runs a call, saying what it's doing meanwhile. A failed call is
   *  reported by HA's own toast, and `refused` said to screen readers
   *  (#53); the status falls back to what is actually in force, and a
   *  length picked for it goes back to `before` (#27). One that went
   *  through, while the tab is open on the same room, gets `undo`, where
   *  given (#25). */
  async _run(e, t, n, i, o) {
    var r;
    this._busy = e;
    let s = !1;
    try {
      await n(), s = !0;
    } catch {
      i && (this._length = i.length, this._pickedNext = i.pickedNext), (r = this.announce) == null || r.call(this, t);
    } finally {
      this._busy = null;
    }
    s && o && this.isConnected && o.key === this._undoKey() && this._offerUndo(o);
  }
  /** Adjusts `zone`, by default the tab's room, to `band`: a new range, or
   *  the one in force re-timed (`retime`), for the words a refusal is said
   *  in. For another room (taps held when the tab moved on, #52) the tab
   *  doesn't wait for the call or put a length back: HA's toast tells of a
   *  refusal, and the words name the room. */
  _sendBand(e, t, n, i, o = this.zone, s = this.entities) {
    if (!this.hass || !o) return;
    const r = this.hass, l = t === "next" ? this._nextChange(s) : null, h = l !== null ? new Date(l).toISOString() : void 0, u = l !== null ? void 0 : t === "next" ? qs : t, g = () => fr(r, { zone: o, low: e.low, high: e.high, hours: u, until: h });
    if (o !== this.zone) {
      g().catch(() => {
        var w;
        const b = s ? zr(this.hass ?? r, { zone: o }, s) : o;
        (w = this.announce) == null || w.call(this, xi[n](b));
      });
      return;
    }
    const p = this._undoFrom();
    this._run(
      `Adjusting to ${Et(e)}`,
      xi[n](),
      g,
      i,
      p ? {
        before: p,
        key: this._undoKey(),
        expect: {
          active: !0,
          low: e.low,
          high: e.high,
          ...l !== null ? { ends: l } : {}
        }
      } : void 0
    );
  }
  /** Sends the taps so far as one change, to the room they were made in;
   *  nothing if they cancel out, unless a length was picked meanwhile. */
  _commitBurst() {
    this._burstTimer !== null && clearTimeout(this._burstTimer), this._burstTimer = null;
    const e = this._burst;
    if (this._burst = null, !e) return;
    const { zone: t, entities: n } = e, i = this._hours(n);
    e.steps !== 0 ? this._sendBand(
      Fo(e.base, e.steps),
      i,
      "adjust",
      e.before,
      t,
      n
    ) : e.picked && this._retime(i, e.before, t, n);
  }
  _dropBurst() {
    this._burstTimer !== null && clearTimeout(this._burstTimer), this._burstTimer = null, this._burst = null;
  }
  /** Gives a running adjustment a new length, keeping its band: the
   *  integration keeps an adjustment's band in the manual values. */
  _retime(e, t, n = this.zone, i = this.entities) {
    var r;
    if (((r = this._stateOf((i == null ? void 0 : i.overrideActive) ?? null)) == null ? void 0 : r.state) !== "on") return;
    const o = this._numericState((i == null ? void 0 : i.manualLow) ?? null), s = this._numericState((i == null ? void 0 : i.manualHigh) ?? null);
    !Number.isFinite(o) || !Number.isFinite(s) || this._sendBand({ low: o, high: s }, e, "retime", t, n, i);
  }
  /** What Undo does, in words: "back to 19–22° until 5 pm", and the status
   *  while it does it. With no schedule, a range has no end to name. Ending
   *  the adjustment is "back to the schedule" where one sets the range, and
   *  "end the adjustment" where that can't be told. */
  _undoWords(e, t) {
    const n = Et(e), i = this._schedule().scheduled;
    if (i === !1) return { label: `back to ${n}`, doing: `Going back to ${n}` };
    if (t === "restore") {
      const o = `until ${$n(e.ends, this.hass)}`;
      return { label: `back to ${n} ${o}`, doing: `Going back to ${n} ${o}` };
    }
    return i === !0 ? { label: "back to the schedule", doing: "Going back to the schedule" } : { label: "end the adjustment", doing: "Ending the adjustment" };
  }
  render() {
    if (!this.hass || !this.entities) return A;
    const e = Date.now(), t = Ri(this.hass, this.entities), { room: n, apparent: i, useApparent: o, feelsLike: s, overrideActive: r, scheduled: l } = t, { low: h, high: u } = t.band, g = cc({ room: n, apparent: i, useApparent: o }), p = Du(t), b = this._burst, w = b && b.steps !== 0 ? `Adjusting to ${Et(Fo(b.base, b.steps))}` : this._busy, $ = uc({
      ...t,
      peak: $o(this.hass, this.entities),
      peakComing: Cc(this.hass, this.entities),
      doing: w,
      now: e,
      formatTime: (E) => $n(E, this.hass)
    });
    return v`
      <div class="temperature">
        <span class="value"
          >${Number.isFinite(g.value) ? `${g.value.toFixed(1)}°` : "—"}</span
        >
        ${g.note ? v`<span class="note">${g.note}</span>` : A}
      </div>
      ${o && !Number.isFinite(i) && Number.isFinite(n) ? v`<div class="warn">
            Apparent temperature mode is on but no humidity reading is available — decisions are
            using the raw room temperature.
          </div>` : A}
      <div class="gauge-row">
        <band-gauge
          .low=${h}
          .high=${u}
          .room=${g.value}
          .roomLabel=${s ? "feels like" : "room"}
          .action=${Mr(t) ? t.action : "unknown"}
        ></band-gauge>
      </div>
      <div class="status ${$.kind}" role="status" aria-live="polite">
        <ha-icon icon=${vn[$.kind]} aria-hidden="true"></ha-icon>
        <span>${$.text}</span>
      </div>
      ${p ? v`<div class="notice">${p}</div>` : A}
      ${this._renderAdjust(r, l)} ${this._renderFeedbackSection()}
    `;
  }
  _renderAdjust(e, t) {
    const n = this._busy !== null ? "true" : "false", i = this._hours(), o = this._nextChange();
    return v`
      <section class="adjust">
        ${t === !1 ? A : v`<h3 id="adjust-for">Adjust for</h3>
              <div class="lengths" role="group" aria-labelledby="adjust-for">
                ${(o !== null ? [1, 3, "next"] : [1, 3]).map(
      (r) => v`<button
                      aria-pressed=${i === r ? "true" : "false"}
                      aria-disabled=${n}
                      data-length=${r}
                      @click=${() => this._onPickLength(r)}
                    >
                      ${r === "next" ? v`Until <span class="time">${$n(o, this.hass)}</span>` : `${r} h`}
                    </button>`
    )}
              </div>`}
        ${this._bandInForce() !== null ? v`<div class="steps">
              <button class="cooler" aria-disabled=${n} @click=${() => this._onStep(-1)}>
                <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon> Cooler
              </button>
              <button class="warmer" aria-disabled=${n} @click=${() => this._onStep(1)}>
                <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon> Warmer
              </button>
            </div>` : A}
        ${t === !1 ? A : v`<button
              class="back"
              aria-disabled=${n === "true" || !e ? "true" : "false"}
              @click=${this._onBackToSchedule}
            >
              ${t === !0 ? "Back to schedule" : "End adjustment"}
            </button>`}
        ${this._renderUndo()}
      </section>
    `;
  }
  /** Undo, where it can be offered: greyed and inert until there's a
   *  change to undo. The same button throughout, so focus stays on it. */
  _renderUndo() {
    var n;
    if (!this.hass || !Ga(this.hass)) return A;
    const e = (n = this._undo) != null && n.shown ? this._undo : null, t = e ? this._undoWords(e.before, Lo(e.before, e.shown) ?? "end").label : null;
    return v`<button
      class="undo"
      aria-disabled=${e ? "false" : "true"}
      aria-label=${t ? `Undo: ${t}` : A}
      @click=${this._onUndo}
    >
      Undo
    </button>`;
  }
  _renderFeedbackSection() {
    return v`
      <section>
        <h3>How does it feel?</h3>
        <div class="feedback-row">
          ${Za.map(
      (e) => v`
              <button
                class="feedback-pill ${this._feedbackConfirmed === e.label ? "confirmed" : this._feedbackFailed === e.label ? "failed" : ""}"
                data-feedback=${e.label}
                aria-label="Feedback: ${e.text}"
                @click=${() => void this._onFeedbackTap(e.label)}
              >
                ${this._feedbackConfirmed === e.label ? "Thanks!" : this._feedbackFailed === e.label ? "Not sent" : e.text}
              </button>
            `
    )}
        </div>
      </section>
    `;
  }
};
bt.styles = [
  Ge,
  Ce`
      :host {
        display: block;
        padding: var(--cb-gap-md);
      }
      .temperature {
        display: flex;
        align-items: baseline;
        gap: var(--cb-gap-sm);
        flex-wrap: wrap;
      }
      .temperature .value {
        font-size: 40px;
        font-weight: 300;
        line-height: 1;
        color: var(--cb-text-primary);
        font-variant-numeric: tabular-nums;
      }
      .temperature .note,
      .warn {
        font-size: 12px;
        color: var(--cb-text-secondary);
      }
      .warn {
        margin-top: 4px;
        font-style: italic;
      }
      .gauge-row {
        margin: var(--cb-gap-md) 0;
      }
      .status {
        display: flex;
        align-items: center;
        gap: var(--cb-gap-sm);
        font-size: 15px;
        color: var(--cb-text-primary);
        /* Two lines' height, whether its words take one or two, so going
           from the room's state to "Adjusting to …" at a tap, and back as
           HA answers, doesn't move the controls below it (#55). */
        min-height: 3.2em;
        min-height: 2lh;
      }
      .status ha-icon {
        --mdc-icon-size: 20px;
        /* Not a theme's --icon-primary-color: the colours below. */
        --icon-primary-color: currentColor;
        color: var(--cb-text-secondary);
      }
      .status.heating ha-icon {
        color: var(--cb-action-heating);
      }
      .status.cooling ha-icon {
        color: var(--cb-action-cooling);
      }
      .status.sensor ha-icon {
        color: var(--warning-color, #ffa600);
      }
      .notice {
        margin-top: 4px;
        font-size: 13px;
        color: var(--cb-text-secondary);
      }
      section {
        margin-top: var(--cb-gap-lg);
      }
      h3 {
        margin: 0 0 var(--cb-gap-sm);
        font-size: 13px;
        font-weight: 500;
        color: var(--cb-text-secondary);
      }
      .lengths,
      .steps {
        display: flex;
        gap: var(--cb-gap-sm);
      }
      .lengths button,
      .steps button,
      .back,
      .undo {
        flex: 1;
        font: inherit;
        /* WCAG 2.5.5: 44px touch targets on a wall panel. */
        min-height: 44px;
        padding: 6px 12px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid var(--divider-color, #cccccc);
        background: transparent;
        color: var(--cb-text-primary);
        cursor: pointer;
      }
      .steps {
        margin-top: var(--cb-gap-sm);
      }
      /* "Until 10:30 pm" takes more room than "1 h": the time on one line. */
      .lengths button[data-length='next'] {
        flex: 1.6;
      }
      .lengths .time {
        white-space: nowrap;
      }
      .steps button {
        font-size: 15px;
      }
      .lengths button[aria-pressed='true'] {
        background: var(--cb-accent, var(--primary-color, #03a9f4));
        /* A border as well as the fill. Forced colours keep it but not the
           fill, and below 100% zoom it can round to the others' width, so
           there the theme's selection colours mark the choice (below). */
        border: 2px solid currentColor;
        color: #ffffff;
        font-weight: 500;
      }
      /* Forced colours (a Windows contrast theme): the length picked is
         filled with the theme's selection colours, as the History chart's
         range on show is (#73, #89); a fill shows at any zoom, and nothing
         changes size. Left to forced colours, its words would sit on a
         plate of the page's colour, so it takes every colour itself, all
         the theme's: its focus ring Highlight, as forced colours make the
         others'. */
      @media (forced-colors: active) {
        .lengths button[aria-pressed='true'] {
          forced-color-adjust: none;
          background: Highlight;
          border-color: Highlight;
          color: HighlightText;
          outline-color: Highlight;
        }
      }
      .lengths button[aria-disabled='true'],
      .steps button[aria-disabled='true'],
      .back[aria-disabled='true'],
      .undo[aria-disabled='true'] {
        opacity: 0.5;
        cursor: default;
      }
      .back,
      .undo {
        display: block;
        width: 100%;
        margin-top: var(--cb-gap-sm);
      }
      button:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 1px;
      }
      .feedback-row {
        display: flex;
        gap: var(--cb-gap-sm);
      }
      .feedback-pill {
        flex: 1;
        font: inherit;
        font-size: 13px;
        /* WCAG 2.5.5: 44px minimum touch target. */
        min-height: 44px;
        padding: 6px 12px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid var(--divider-color, #cccccc);
        background: transparent;
        color: var(--cb-text-primary);
        cursor: pointer;
      }
      .feedback-pill.confirmed {
        background: var(--success-color, #2e7d32);
        color: #ffffff;
        border-color: transparent;
      }
      /* Two pixels of the error colour, inset, so the pill keeps its size. */
      .feedback-pill.failed {
        border-color: var(--error-color, #db4437);
        box-shadow: inset 0 0 0 1px var(--error-color, #db4437);
      }
    `
];
Bt([
  M({ attribute: !1 })
], bt.prototype, "hass", 2);
Bt([
  M({ type: String })
], bt.prototype, "zone", 2);
Bt([
  M({ attribute: !1 })
], bt.prototype, "entities", 2);
Bt([
  M({ attribute: !1 })
], bt.prototype, "announce", 2);
Bt([
  W()
], bt.prototype, "_feedbackConfirmed", 2);
Bt([
  W()
], bt.prototype, "_feedbackFailed", 2);
Bt([
  W()
], bt.prototype, "_length", 2);
Bt([
  W()
], bt.prototype, "_burst", 2);
Bt([
  W()
], bt.prototype, "_busy", 2);
Bt([
  W()
], bt.prototype, "_undo", 2);
bt = Bt([
  Ve("comfort-band-now-tab")
], bt);
const Ec = 5e3, ud = 1e4;
function dd(e, t) {
  return !(e.active !== t.active || e.low !== void 0 && Math.abs(e.low - t.low) > 0.05 || e.high !== void 0 && Math.abs(e.high - t.high) > 0.05 || e.ends !== void 0 && (t.ends === null || Math.abs(e.ends - t.ends) > 1e3));
}
function Vo(e, t) {
  return e.active === t.active && e.ends === t.ends && e.low === t.low && e.high === t.high;
}
function Ja(e, t) {
  return dd(e.expect, t) && !Vo(e.before, t);
}
function Dc(e, t = Date.now()) {
  return e.active && e.ends !== null && e.ends > t + Ec;
}
function Lo(e, t) {
  return Dc(e) ? "restore" : t.active ? "end" : null;
}
const Qa = (e, t, n) => {
  const i = /* @__PURE__ */ new Map();
  for (let o = t; o <= n; o++) i.set(e[o], o);
  return i;
}, fd = gc(class extends mc {
  constructor(e) {
    if (super(e), e.type !== Ou.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(e, t, n) {
    let i;
    n === void 0 ? n = t : t !== void 0 && (i = t);
    const o = [], s = [];
    let r = 0;
    for (const l of e) o[r] = i ? i(l, r) : r, s[r] = n(l, r), r++;
    return { values: s, keys: o };
  }
  render(e, t, n) {
    return this.dt(e, t, n).values;
  }
  update(e, [t, n, i]) {
    const o = Lu(e), { values: s, keys: r } = this.dt(t, n, i);
    if (!Array.isArray(o)) return this.ut = r, s;
    const l = this.ut ??= [], h = [];
    let u, g, p = 0, b = o.length - 1, w = 0, $ = s.length - 1;
    for (; p <= b && w <= $; ) if (o[p] === null) p++;
    else if (o[b] === null) b--;
    else if (l[p] === r[w]) h[w] = In(o[p], s[w]), p++, w++;
    else if (l[b] === r[$]) h[$] = In(o[b], s[$]), b--, $--;
    else if (l[p] === r[$]) h[$] = In(o[p], s[$]), eo(e, h[$ + 1], o[p]), p++, $--;
    else if (l[b] === r[w]) h[w] = In(o[b], s[w]), eo(e, o[p], o[b]), b--, w++;
    else if (u === void 0 && (u = Qa(r, w, $), g = Qa(l, p, b)), u.has(l[p])) if (u.has(l[b])) {
      const E = g.get(r[w]), F = E !== void 0 ? o[E] : null;
      if (F === null) {
        const H = eo(e, o[p]);
        In(H, s[w]), h[w] = H;
      } else h[w] = In(F, s[w]), eo(e, o[p], F), o[E] = null;
      w++;
    } else Vs(o[b]), b--;
    else Vs(o[p]), p++;
    for (; w <= $; ) {
      const E = eo(e, h[$ + 1]);
      In(E, s[w]), h[w++] = E;
    }
    for (; p <= b; ) {
      const E = o[p++];
      E !== null && Vs(E);
    }
    return this.ut = r, bc(e, h), Zn;
  }
});
var pd = Object.defineProperty, gd = Object.getOwnPropertyDescriptor, Or = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? gd(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && pd(t, n, o), o;
};
const Ro = 14, Io = 28, jn = 600, to = 200, Ys = [0, 6, 12, 18, 24], so = 32, Xa = [14, 18, 22, 26];
function xn(e) {
  const t = /^(\d{1,2}):(\d{2})$/.exec(e);
  return t ? parseInt(t[1], 10) * 60 + parseInt(t[2], 10) : 0;
}
function el(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
let vo = class extends Te {
  constructor() {
    super(...arguments), this.transitions = [], this.now = null;
  }
  _timeToX(e) {
    return e / (24 * 60) * jn;
  }
  _tempToY(e) {
    const t = el(e, Ro, Io);
    return to - (t - Ro) / (Io - Ro) * to;
  }
  /** Collect (x, y) corners of a stepped line over one day. The day wraps:
   *  the value held from 00:00 until the first transition fires is the
   *  same as the value held from the last transition until 24:00.
   *  Assumes `transitions` is sorted by `at` ascending — the caller sorts. */
  _stepPoints(e, t) {
    const n = e[e.length - 1][t], i = [[0, this._tempToY(n)]];
    let o = n;
    for (const s of e) {
      const r = this._timeToX(xn(s.at));
      i.push([r, this._tempToY(o)]), i.push([r, this._tempToY(s[t])]), o = s[t];
    }
    return i.push([jn, this._tempToY(o)]), i;
  }
  _pointsToPath(e) {
    return e.map(([t, n], i) => `${i === 0 ? "M" : "L"} ${t} ${n}`).join(" ");
  }
  _fillFromPoints(e, t) {
    const n = this._pointsToPath(e), i = t.slice().reverse().map(([o, s]) => `L ${o} ${s}`).join(" ");
    return `${n} ${i} Z`;
  }
  render() {
    const e = [...this.transitions].sort((h, u) => xn(h.at) - xn(u.at)), t = e.length > 0, n = t ? this._stepPoints(e, "low") : [], i = t ? this._stepPoints(e, "high") : [], o = t ? this._pointsToPath(n) : "", s = t ? this._pointsToPath(i) : "", r = t ? this._fillFromPoints(i, n) : "", l = this.now !== null && Number.isFinite(this.now) ? this._timeToX(el(this.now, 0, 24 * 60)) : null;
    return v`
      <div class="chart">
        <svg
          viewBox="0 0 ${jn} ${to}"
          preserveAspectRatio="none"
          role="img"
          aria-label="The comfortable range through the day"
        >
          <title>The comfortable range through the day</title>
          ${Xa.map(
      (h) => Xi`<line class="grid" x1="0" x2=${jn} y1=${this._tempToY(h)} y2=${this._tempToY(h)}></line>`
    )}
          ${Ys.map(
      (h) => Xi`<line class="grid" y1="0" y2=${to} x1=${h / 24 * jn} x2=${h / 24 * jn}></line>`
    )}
          ${t ? Xi`
                <path class="fill" d=${r}></path>
                <path class="line low" d=${o}></path>
                <path class="line high" d=${s}></path>
              ` : null}
          ${e.map((h) => {
      const u = this._timeToX(xn(h.at));
      return Xi`
              <line class="marker low" x1=${u} x2=${u} y1=${this._tempToY(h.low)} y2=${this._tempToY(h.low)}></line>
              <line class="marker high" x1=${u} x2=${u} y1=${this._tempToY(h.high)} y2=${this._tempToY(h.high)}></line>
            `;
    })}
          ${l !== null ? Xi`<line class="now-line" x1=${l} x2=${l} y1="0" y2=${to}></line>` : null}
        </svg>
        ${l !== null ? v`<div
              class="now-label"
              aria-hidden="true"
              style="left: calc(${so}px + (100% - ${so}px) * ${l / jn})"
            >
              Now
            </div>` : null}
        ${Xa.map(
      (h) => v`<div
              class="axis-label y"
              style="top: ${(Io - h) / (Io - Ro) * 100}%"
            >
              ${h}°
            </div>`
    )}
        ${Ys.map((h, u) => {
      const g = u === 0 ? "axis-label x start" : u === Ys.length - 1 ? "axis-label x end" : "axis-label x";
      return v`<div
            class=${g}
            style="left: calc(${so}px + (100% - ${so}px) * ${h / 24})"
          >
            ${h}h
          </div>`;
    })}
      </div>
      ${t ? v`<div class="legend" aria-hidden="true">
            <span class="low">Low</span><span class="high">High</span>
          </div>` : null}
    `;
  }
};
vo.styles = [
  Ge,
  Ce`
      :host {
        display: block;
        position: relative;
        /* Room above for the now label, clear of the line over the chart. */
        margin: 18px 0 var(--cb-gap-md);
      }
      .chart {
        position: relative;
        width: 100%;
        height: 200px;
        /* Reserve a left gutter so the Y-axis temperature labels sit
           inside the chart's bounding box. Without this they overflow
           the schedule-tab's 12 px padding and the modal clips their
           leading digit ("25°" rendered as "5°"). */
        padding-left: ${ts(so)}px;
        box-sizing: border-box;
        /* Room below for the hour labels (16 px down), with or without the
           legend: the legend's own margin would collapse into this one. */
        margin-bottom: 22px;
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .grid {
        stroke: var(--cb-track-bg);
        stroke-width: 1;
        vector-effect: non-scaling-stroke;
        fill: none;
      }
      .fill {
        fill: var(--cb-track-bg);
        opacity: 0.4;
      }
      .line {
        fill: none;
        stroke: var(--cb-accent, var(--primary-color, #03a9f4));
        stroke-width: 2;
        stroke-linejoin: round;
        stroke-linecap: round;
        vector-effect: non-scaling-stroke;
        pointer-events: none;
      }
      .line.low,
      .marker.low {
        stroke: var(--cb-action-heating);
      }
      .line.high,
      .marker.high {
        stroke: var(--cb-action-cooling);
      }
      /* A dot: a line of no length with a round cap. Its stroke doesn't
         scale, so it stays round where a circle would stretch with the
         chart's width. */
      .marker {
        stroke-width: 9;
        stroke-linecap: round;
        vector-effect: non-scaling-stroke;
        pointer-events: none;
      }
      .now-line {
        stroke: var(--cb-text-secondary);
        stroke-width: 1.5;
        stroke-dasharray: 4 3;
        vector-effect: non-scaling-stroke;
        pointer-events: none;
      }
      /* Text in HTML over the chart, as the axis labels are: the SVG
         stretches to the card's width. */
      .now-label {
        position: absolute;
        top: -14px;
        transform: translateX(-50%);
        font-size: 11px;
        line-height: 1;
        color: var(--cb-text-secondary);
        pointer-events: none;
        white-space: nowrap;
      }
      /* Below the chart, clear of its lines and labels. */
      .legend {
        display: flex;
        justify-content: flex-end;
        gap: var(--cb-gap-md);
        font-size: 11px;
        color: var(--cb-text-secondary);
      }
      /* A swatch of the line's colour: text in it would be too faint.
         Spaced on its word's side, in right-to-left too (#101). */
      .legend span::before {
        content: '';
        display: inline-block;
        width: 14px;
        height: 3px;
        margin-inline-end: 6px;
        vertical-align: middle;
        border-radius: 2px;
      }
      .legend .low::before {
        background: var(--cb-action-heating);
      }
      .legend .high::before {
        background: var(--cb-action-cooling);
      }
      /* Forced colours (a Windows contrast theme) give both swatches the
         page's colour but leave the chart's lines alone, so the legend no
         longer said which line was which (#98). The swatches keep their
         colours there, as the lines do, each ringed in the text colour so it
         shows against the page whatever its colour. The ring is a shadow,
         which takes no room. */
      @media (forced-colors: active) {
        .legend span::before {
          forced-color-adjust: none;
          box-shadow: 0 0 0 1px CanvasText;
        }
      }
      .axis-label {
        position: absolute;
        font-size: 10px;
        color: var(--cb-text-secondary);
        font-variant-numeric: tabular-nums;
        pointer-events: none;
      }
      .axis-label.x {
        bottom: -16px;
        transform: translateX(-50%);
      }
      .axis-label.x.start {
        transform: translateX(0);
      }
      .axis-label.x.end {
        transform: translateX(-100%);
      }
      .axis-label.y {
        left: 4px;
        transform: translateY(-50%);
        text-align: right;
        width: 24px;
      }
    `
];
Or([
  M({ type: Array })
], vo.prototype, "transitions", 2);
Or([
  M({ attribute: !1 })
], vo.prototype, "now", 2);
vo = Or([
  Ve("comfort-band-schedule-chart")
], vo);
const ko = Ce`
  .error {
    position: relative;
    /* Keeps the tint, behind the words, in front of what's behind the box. */
    isolation: isolate;
    display: flex;
    align-items: center;
    gap: var(--cb-gap-sm);
    padding: var(--cb-gap-sm);
    color: var(--cb-text-primary);
    font-size: 13px;
    line-height: 1.35;
    /* HA's reason, or a profile's name, can be long with no space (#146). */
    overflow-wrap: anywhere;
  }
  .error::before {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline: 0;
    z-index: -1;
    border-radius: 6px;
    background: var(--error-color, #db4437);
    opacity: 0.12;
  }
  .error svg {
    flex: none;
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    color: var(--error-color, #db4437);
  }
  /* Forced colours (a Windows contrast theme) leave an icon its own colour,
     which can be close to the theme's background: it takes the words'. */
  @media (forced-colors: active) {
    .error svg {
      color: inherit;
    }
  }
  /* Scrolled into view, room for the buttons' focus ring below them. */
  .end {
    scroll-margin-bottom: var(--cb-gap-md);
  }
`;
function Kn(e) {
  return v`<div class="error" role="alert">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M12 7v6m0 2v2"></path>
    </svg>
    <span>${e}</span>
  </div>`;
}
function Fr(e) {
  var t;
  (t = e.querySelector(".end")) == null || t.scrollIntoView({ block: "nearest" });
}
var md = Object.defineProperty, bd = Object.getOwnPropertyDescriptor, Tn = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? bd(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && md(t, n, o), o;
};
let Qt = class extends Te {
  constructor() {
    super(...arguments), this.transition = null, this.isNew = !1, this._at = "06:00", this._low = 19, this._high = 22, this._error = null, this._errors = 0, this._onSave = () => {
      this._validate() && this.dispatchEvent(
        new CustomEvent("dialog-save", {
          detail: { transition: { at: this._at, low: this._low, high: this._high } },
          bubbles: !0,
          composed: !0
        })
      );
    }, this._onCancel = () => {
      this.dispatchEvent(new CustomEvent("dialog-cancel", { bubbles: !0, composed: !0 }));
    }, this._onDelete = () => {
      this.transition && this.dispatchEvent(
        new CustomEvent("dialog-delete", {
          detail: { at: this.transition.at },
          bubbles: !0,
          composed: !0
        })
      );
    };
  }
  willUpdate(e) {
    e.has("transition") && this.transition && (this._at = this.transition.at, this._low = this.transition.low, this._high = this.transition.high, this._error = null);
  }
  firstUpdated() {
    queueMicrotask(() => {
      var e;
      return (e = this._atInput) == null ? void 0 : e.focus();
    });
  }
  updated(e) {
    e.has("_error") && this._error && Fr(this.renderRoot);
  }
  /** Says `why` the form can't be saved or deleted from. */
  refuse(e) {
    this._error = { words: e, n: ++this._errors };
  }
  _validate() {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(this._at) ? Number.isNaN(this._low) || Number.isNaN(this._high) ? (this.refuse("Lowest and highest must be numbers."), !1) : this._low >= this._high ? (this.refuse("Lowest must be below highest."), !1) : this._low < 10 || this._high > 35 ? (this.refuse("Temperatures must be between 10 °C and 35 °C."), !1) : (this._error = null, !0) : (this.refuse("Time must be HH:MM (24h, e.g. 06:00)."), !1);
  }
  render() {
    return v`
      <h3>${this.isNew ? "Add a change" : "Edit this change"}</h3>
      <label>
        Time (HH:MM)
        <input
          name="at"
          type="text"
          inputmode="numeric"
          .value=${this._at}
          @input=${(e) => this._at = e.target.value}
        />
      </label>
      <label>
        Lowest (°C)
        <input
          name="low"
          type="number"
          step="0.5"
          min="10"
          max="35"
          .value=${String(this._low)}
          @input=${(e) => this._low = parseFloat(e.target.value)}
        />
      </label>
      <label>
        Highest (°C)
        <input
          name="high"
          type="number"
          step="0.5"
          min="10"
          max="35"
          .value=${String(this._high)}
          @input=${(e) => this._high = parseFloat(e.target.value)}
        />
      </label>
      <div class="end">
        ${this._error ? _c(this._error.n, Kn(this._error.words)) : null}
        <div class="actions">
          ${this.isNew ? null : v`<button class="button danger" @click=${this._onDelete}>Delete</button>`}
          <div class="spacer"></div>
          <button class="button secondary" @click=${this._onCancel}>Cancel</button>
          <button class="button primary" @click=${this._onSave}>Save</button>
        </div>
      </div>
    `;
  }
};
Qt.styles = [
  Ge,
  ko,
  Ce`
      :host {
        display: block;
        padding: var(--cb-gap-md);
        /* See modal.ts for why we avoid --ha-card-background here:
           per-card theme overrides (e.g. a transparent floorplan
           overlay) would otherwise make this nested dialog unreadable. */
        background: var(--card-background-color, var(--primary-background-color, #ffffff));
        color: var(--cb-text-primary);
        border-radius: var(--cb-radius-card);
        /* color-scheme: light dark inherited from tokens; tells the
           browser to use dark-mode defaults for native form controls
           when the HA theme is dark. */
      }
      h3 {
        margin: 0 0 var(--cb-gap-md);
        font-size: 14px;
        font-weight: 500;
        color: var(--cb-text-primary);
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-bottom: var(--cb-gap-md);
        font-size: 12px;
        /* Bumped from secondary → primary; the secondary contrast was
           too low against HA's dark dialog bg in real-world testing. */
        color: var(--cb-text-primary);
      }
      /* 44px tall (WCAG 2.5.5), and 16px type: iOS zooms the page into a
         field set smaller when it's focused (#3). */
      input {
        font: inherit;
        font-size: 16px;
        min-height: 44px;
        box-sizing: border-box;
        padding: 8px;
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: 6px;
        color: var(--cb-text-primary);
        background-color: var(
          --mdc-text-field-fill-color,
          var(--secondary-background-color, var(--card-background-color, #ffffff))
        );
        appearance: none;
        -webkit-appearance: none;
      }
      input::placeholder {
        color: var(--cb-text-secondary);
        opacity: 1;
      }
      input:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 1px;
      }
      .error {
        margin-bottom: var(--cb-gap-md);
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--cb-gap-sm);
      }
      .actions .spacer {
        flex: 1;
      }
      .button {
        font: inherit;
        padding: 6px 12px;
        /* WCAG 2.5.5: 44×44 minimum touch target on action buttons. */
        min-height: 44px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid transparent;
        cursor: pointer;
        font-size: 13px;
      }
      .button.primary {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #ffffff);
      }
      .button.secondary {
        background: transparent;
        border-color: var(--divider-color, #cccccc);
        color: var(--cb-text-primary);
      }
      .button.danger {
        background: transparent;
        color: var(--error-color, #b71c1c);
        border-color: var(--divider-color, #cccccc);
      }
    `
];
Tn([
  M({ type: Object })
], Qt.prototype, "transition", 2);
Tn([
  M({ type: Boolean })
], Qt.prototype, "isNew", 2);
Tn([
  W()
], Qt.prototype, "_at", 2);
Tn([
  W()
], Qt.prototype, "_low", 2);
Tn([
  W()
], Qt.prototype, "_high", 2);
Tn([
  W()
], Qt.prototype, "_error", 2);
Tn([
  Li('input[name="at"]')
], Qt.prototype, "_atInput", 2);
Qt = Tn([
  Ve("transition-edit-dialog")
], Qt);
function tl(e, t) {
  var o, s, r;
  const n = (o = t == null ? void 0 : t.config) == null ? void 0 : o.time_zone;
  if (n)
    try {
      const l = new Intl.DateTimeFormat("en-GB", {
        timeZone: n,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(e), h = Number((s = l.find((g) => g.type === "hour")) == null ? void 0 : s.value), u = Number((r = l.find((g) => g.type === "minute")) == null ? void 0 : r.value);
      if (Number.isFinite(h) && Number.isFinite(u)) return h * 60 + u;
    } catch {
    }
  const i = new Date(e);
  return i.getHours() * 60 + i.getMinutes();
}
function _d(e, t) {
  if (e.length === 0) return null;
  let n = e.length - 1;
  for (let i = 0; i < e.length; i++)
    xn(e[i].at) <= t && (n = i);
  return n;
}
function vd(e) {
  if (e.length < 2) return e.map(() => !1);
  const t = (n) => Math.round(n * 10);
  return e.map((n, i) => {
    const o = e[(i + e.length - 1) % e.length];
    return t(n.low) === t(o.low) && t(n.high) === t(o.high);
  });
}
function Zo(e, t) {
  const n = t.scheduleAssignment;
  if (typeof n != "string") return uo(t, "v0.14") ? null : !0;
  const i = e.states[n];
  if (!i || i.state === "unavailable") return null;
  const o = i.attributes.schedule_id;
  return o === null ? !0 : typeof o == "string" ? !1 : null;
}
function wd(e, t) {
  if (Zo(e, t) !== !1) return null;
  const n = e.states[t.scheduleAssignment];
  return n != null && n.state && n.state !== "unknown" ? n.state : null;
}
function yd(e, t, n) {
  var h;
  const i = Ri(e, t);
  if (!Number.isFinite(i.band.low) || !Number.isFinite(i.band.high)) return null;
  const o = (h = e.config) == null ? void 0 : h.time_zone, s = (u) => u !== null && u > n, r = (u, g) => [
    u,
    { whole: _o(g, n, e, o) }
  ];
  let l = [];
  if (i.overrideActive)
    i.scheduled === !0 && (l = s(i.overrideEnds) ? r(", adjusted until ", i.overrideEnds) : [", adjusted"]);
  else {
    const u = $o(e, t);
    (u == null ? void 0 : u.kind) === "relaxed" ? l = s(u.at) ? r(", relaxed for a peak until ", u.at) : [", relaxed for a peak"] : (u == null ? void 0 : u.kind) === "ahead" && (l = s(u.at) ? r(", getting ready for a peak starting ", u.at) : [", getting ready for a peak"]);
  }
  return ["Now ", { whole: Et(i.band) }, ...l];
}
function xd(e, t, n) {
  var g, p;
  const i = Ri(e, t);
  if (i.scheduled !== !0 || i.nextChange === null || i.nextChange <= n) return null;
  const o = t.nextBandChange, s = o !== null ? (g = e.states[o]) == null ? void 0 : g.attributes : void 0, r = s == null ? void 0 : s.low, l = s == null ? void 0 : s.high;
  if (typeof r != "number" || typeof l != "number" || !Number.isFinite(r) || !Number.isFinite(l)) return null;
  const h = _o(i.nextChange, n, e, (p = e.config) == null ? void 0 : p.time_zone);
  return [
    `The ${Zo(e, t) === !1 ? "shared schedule" : "schedule"}’s next change: `,
    { whole: h },
    { whole: ` → ${Et({ low: r, high: l })}` }
  ];
}
const $d = "unknown_command", kd = 5e3;
function Mc(e, t, n) {
  var u, g;
  let i = null, o = null, s;
  const r = async () => {
    if (e.connected === !1) return;
    const p = Symbol();
    i = p;
    try {
      const b = await t((w) => {
        i === p && n.event(w);
      });
      if (i !== p) {
        b();
        return;
      }
      o = b;
    } catch (b) {
      if (i !== p) return;
      (b == null ? void 0 : b.code) === $d && (s = setTimeout(r, kd)), n.refused(b);
    }
  }, l = () => {
    clearTimeout(s), i = null, o = null;
  }, h = () => void r();
  return (u = e.addEventListener) == null || u.call(e, "disconnected", l), (g = e.addEventListener) == null || g.call(e, "ready", h), r(), () => {
    var p, b;
    (p = e.removeEventListener) == null || p.call(e, "disconnected", l), (b = e.removeEventListener) == null || b.call(e, "ready", h), clearTimeout(s), i = null, o == null || o(), o = null;
  };
}
var Sd = Object.defineProperty, Ad = Object.getOwnPropertyDescriptor, Ze = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? Ad(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && Sd(t, n, o), o;
};
function nl(e, t) {
  return xn(e.at) - xn(t.at);
}
function Td(e, t) {
  return e.length === t.length && e.every((n, i) => n.at === t[i].at && n.low === t[i].low && n.high === t[i].high);
}
const Zs = 15, Js = 24 * 60;
function Cd(e) {
  if (e.length === 0) return "06:00";
  const t = new Set(e.map((i) => xn(i.at))), n = Math.max(...t);
  for (let i = 1; i <= Js / Zs; i++) {
    const o = (n + i * Zs) % Js;
    if (!t.has(o)) return il(o);
  }
  return il((n + Zs) % Js);
}
function il(e) {
  const t = Math.floor(e / 60), n = e % 60;
  return `${t.toString().padStart(2, "0")}:${n.toString().padStart(2, "0")}`;
}
let We = class extends Te {
  constructor() {
    super(...arguments), this.zone = "", this._editingList = !1, this._now = Date.now(), this._clock = null, this._scheduled = null, this._focusAfterMode = null, this._profile = "", this._listProfile = "", this._listZone = "", this._profileNotice = null, this._focusNotice = !1, this._focused = null, this._transitions = [], this._held = [], this._sent = [], this._heard = 0, this._loading = !1, this._error = null, this._mode = "list", this._editing = null, this._confirmingDeleteAt = null, this._adding = null, this._focusTrigger = null, this._onEditSchedule = () => {
      this._editingList = !0, this._focusAfterMode = "add";
    }, this._onDoneEditing = () => {
      this._editingList = !1, this._confirmingDeleteAt = null, this._focusAfterMode = "edit";
    }, this._onAddClicked = () => {
      this._confirmingDeleteAt = null, this._focusTrigger = { kind: "add" }, this._adding = {
        at: Cd(this._transitions),
        low: Dd(this._transitions),
        high: Md(this._transitions)
      }, this._editing = null, this._mode = "add";
    }, this._onRowClicked = (e) => (t) => {
      this._openEdit(e, "row");
    }, this._onRowKeydown = (e) => (t) => {
      if (t.target === t.currentTarget) {
        if (t.key === "Enter" || t.key === " ") {
          t.preventDefault(), this._openEdit(e, "row");
          return;
        }
        (t.key === "Delete" || t.key === "Backspace") && (t.preventDefault(), this._focusTrigger = { kind: "row", at: e.at }, this._confirmingDeleteAt = e.at);
      }
    }, this._onEditClicked = (e) => (t) => {
      t.stopPropagation(), this._openEdit(e, "edit");
    }, this._onDeleteClicked = (e) => (t) => {
      t.stopPropagation(), this._focusTrigger = { kind: "row", at: e.at, button: "delete" }, this._confirmingDeleteAt = e.at;
    }, this._onCancelDelete = (e) => {
      e.stopPropagation(), this._confirmingDeleteAt = null, this.updateComplete.then(() => this._restoreFocus());
    }, this._onConfirmDelete = async (e) => {
      e.stopPropagation();
      const t = this._confirmingDeleteAt;
      if (!t || !this.hass) return;
      this._confirmingDeleteAt = null;
      const n = this._transitions.filter((i) => i.at !== t);
      this.updateComplete.then(() => this._restoreFocus()), await this._writeSchedule(n);
    }, this._onConfirmKeydown = (e) => {
      e.key === "Escape" && (e.preventDefault(), this._confirmingDeleteAt = null, this.updateComplete.then(() => this._restoreFocus()));
    }, this._onDialogSave = async (e) => {
      if (this._gone(e)) return;
      const t = e.detail.transition, n = [];
      if (this._mode === "edit" && this._editing) {
        const i = this._editing.at;
        for (const o of this._transitions)
          o.at !== i && o.at !== t.at && n.push(o);
        n.push(t);
      } else {
        for (const i of this._transitions)
          i.at !== t.at && n.push(i);
        n.push(t);
      }
      n.sort(nl), this._exitDialogMode(), await this._writeSchedule(n);
    }, this._onDialogDelete = async (e) => {
      if (this._gone(e)) return;
      const t = this._transitions.filter((n) => n.at !== e.detail.at);
      this._exitDialogMode(), await this._writeSchedule(t);
    }, this._onDialogCancel = () => {
      this._exitDialogMode();
    };
  }
  willUpdate(e) {
    var n;
    if (this._focused = ((n = this.shadowRoot) == null ? void 0 : n.activeElement) ?? null, e.has("hass") && (this._now = Date.now()), e.has("zone") && (this._scheduled = null), this.hass && this.entities) {
      const i = Ri(this.hass, this.entities).scheduled;
      i !== null && (this._scheduled = i);
    }
    const t = e;
    (t.has("_mode") && this._mode !== "list" || t.has("_confirmingDeleteAt") && this._confirmingDeleteAt !== null) && (this._profileNotice = null), e.has("hass") && this.hass && this._profile === "" && (this._profile = sl(this.hass) ?? "home", this._subscribe()), e.has("_transitions") && this._confirmingDeleteAt !== null && !this._transitions.some((i) => i.at === this._confirmingDeleteAt) && (this._confirmingDeleteAt = null);
  }
  updated(e) {
    var s, r, l, h, u;
    const t = e.has("hass") && this.hass ? sl(this.hass) : null, n = t && t !== this._profile ? t : null, i = e.has("zone") && e.get("zone") !== void 0;
    if ((n || i) && (this._profileNotice = null, (this._mode !== "list" || this._confirmingDeleteAt !== null) && this._dropChange(i ? al : rl(this._listProfile, n)), n && (this._profile = n), this._transitions = [], this._held = [], this._sent = [], this._listProfile = "", this._listZone = "", this._resubscribe()), this._focusNotice) {
      const g = (s = this.shadowRoot) == null ? void 0 : s.querySelector(".profile-notice");
      g && (this._focusNotice = !1, g.focus());
    }
    if (e.has("_confirmingDeleteAt") && this._confirmingDeleteAt !== null) {
      const g = (r = this.shadowRoot) == null ? void 0 : r.querySelector(
        "li.row.confirm .button.secondary"
      );
      g == null || g.focus();
    }
    if (this._focusAfterMode) {
      const g = this._focusAfterMode;
      this._focusAfterMode = null, (h = (l = this.shadowRoot) == null ? void 0 : l.querySelector(
        g === "add" ? ".list-toolbar .button.primary" : ".list-toolbar .button.secondary"
      )) == null || h.focus();
    }
    const o = this._focused;
    o && !((u = this.shadowRoot) != null && u.activeElement) && (o.isConnected ? o.focus({ preventScroll: !0 }) : this.updateComplete.then(() => {
      var g, p, b;
      (g = this.shadowRoot) != null && g.activeElement || (b = (p = this.shadowRoot) == null ? void 0 : p.querySelector(".list-toolbar button.primary")) == null || b.focus({ preventScroll: !0 });
    }));
  }
  connectedCallback() {
    super.connectedCallback(), this._now = Date.now(), this._tick(), this.hass && this.zone && this._profile && !this._unsub && this._subscribe();
  }
  /** Moves "now" on at the next minute, and again at each after it. */
  _tick() {
    this._clock = setTimeout(
      () => {
        this._now = Date.now(), this._tick();
      },
      6e4 - Date.now() % 6e4
    );
  }
  disconnectedCallback() {
    this._clock !== null && clearTimeout(this._clock), this._clock = null, this._unsubscribe(), super.disconnectedCallback();
  }
  _subscribe() {
    const e = this.hass;
    if (!e || !this.zone || !this._profile) {
      this._loading = !1;
      return;
    }
    if (!this.isConnected) return;
    const t = this.zone, n = this._profile;
    this._transitions.length === 0 && (this._loading = !0), this._error = null, this._unsub = Mc(
      e.connection,
      (i) => Uu(e, { zone: t, profile: n }, i),
      {
        event: (i) => {
          this._listZone = t, this._listProfile = n, this._held = i != null && i.baseline ? [...i.baseline].sort(nl) : [], this._heard++;
          const o = this._sent.findIndex((s) => Td(s, this._held));
          this._sent = this._sent.slice(o + 1), this._show(), this._error = null, this._loading = !1;
        },
        refused: (i) => {
          this._error = Mi("Failed to load schedule", i), this._loading = !1;
        }
      }
    );
  }
  _unsubscribe() {
    var e;
    (e = this._unsub) == null || e.call(this), this._unsub = void 0;
  }
  _resubscribe() {
    this._unsubscribe(), this._subscribe();
  }
  _openEdit(e, t) {
    this._confirmingDeleteAt = null, this._focusTrigger = {
      kind: "row",
      at: e.at,
      button: t === "edit" ? "edit" : void 0
    }, this._editing = e, this._mode = "edit";
  }
  // ----- dialog handlers -----
  /** Whether the change the form is on has gone from the list, as another
   *  card has moved or deleted it, say. Saving the form would add a second
   *  one (#159). The form stays, with what's typed, and says so. Another
   *  change that has since taken its time can't be told from it. */
  _gone(e) {
    const t = this._editing;
    return !t || this._transitions.some((n) => n.at === t.at) ? !1 : (e.target.refuse(Ed), !0);
  }
  /** Closes the form or the delete confirm without writing, and says why
   *  with `notice`: the active profile, or the room, changed while the
   *  change was being made. */
  _dropChange(e) {
    this._profileNotice = e, this._mode = "list", this._editing = null, this._adding = null, this._confirmingDeleteAt = null, this._focusTrigger = null, this._focusNotice = !0;
  }
  _exitDialogMode() {
    this._mode = "list", this._editing = null, this._adding = null, this.updateComplete.then(() => this._restoreFocus());
  }
  _restoreFocus() {
    const e = this._focusTrigger;
    if (this._focusTrigger = null, !e) return;
    const t = this.shadowRoot;
    if (!t) return;
    let n = null;
    if (e.kind === "add")
      n = t.querySelector(".list-toolbar button.primary");
    else {
      const i = t.querySelector(`li.row[data-at="${e.at}"]`);
      i && e.button === "edit" ? n = i.querySelector("button.secondary") : i && e.button === "delete" ? n = i.querySelector("button.danger") : n = i;
    }
    n = n ?? t.querySelector(".list-toolbar button.primary"), n == null || n.focus();
  }
  /** Puts the newest save still waiting on screen, or with none, HA's list. */
  _show() {
    this._transitions = this._sent[this._sent.length - 1] ?? this._held;
  }
  async _writeSchedule(e) {
    if (!this.hass) return;
    if (this._listZone !== this.zone || this._listProfile !== this._profile) {
      this._profileNotice = this._listZone !== this.zone ? al : rl(this._listProfile, this._profile), this._focusTrigger = null, this._focusNotice = !0;
      return;
    }
    this._sent = [...this._sent, e], this._show();
    const t = this._heard;
    try {
      await Bu(this.hass, {
        zone: this.zone,
        profile: this._profile,
        transitions: e
      });
      const n = this._sent.indexOf(e);
      if (n < 0) return;
      this._sent = this._sent.slice(n + 1), this._heard === t && (this._held = e), this._show();
    } catch (n) {
      this._sent = this._sent.filter((s) => s !== e), this._show();
      const i = this._editing, o = this._transitions.some(
        (s) => s.at === (i == null ? void 0 : i.at) && s.low === i.low && s.high === i.high
      );
      i && !o && (this._mode = "list", this._editing = null), this._profileNotice = Mi("Failed to save schedule", n), this._confirmingDeleteAt = null, this._focusTrigger = null, this._focusNotice = !0, this.requestUpdate();
    }
  }
  render() {
    if (!this.hass) return A;
    if (this._mode === "add" || this._mode === "edit") {
      const t = this._mode === "edit" ? this._editing : this._adding;
      return v`
        <transition-edit-dialog
          .transition=${t}
          .isNew=${this._mode === "add"}
          @dialog-save=${this._onDialogSave}
          @dialog-cancel=${this._onDialogCancel}
          @dialog-delete=${this._onDialogDelete}
        ></transition-edit-dialog>
      `;
    }
    const e = this._listInForce();
    return v`
      ${this._renderHeader()}
      ${this._profileNotice ? v`<div class="profile-notice" role="status" tabindex="-1">${this._profileNotice}</div>` : A}
      ${this._renderNow()}
      ${this._loading ? v`<div class="loading">Loading schedule…</div>` : this._error ? Kn(this._error) : v`
              <comfort-band-schedule-chart
                .transitions=${this._transitions}
                .now=${e ? tl(this._now, this.hass) : null}
              ></comfort-band-schedule-chart>
              <div class="list-toolbar">
                ${this._editingList ? v`<button class="button primary" @click=${this._onAddClicked}>
                        + Add a change
                      </button>
                      <button class="button secondary" @click=${this._onDoneEditing}>Done</button>` : v`<button class="button secondary" @click=${this._onEditSchedule}>
                      Edit schedule
                    </button>`}
              </div>
              ${this._renderList(e)}
            `}
    `;
  }
  /**
   * Which profile's schedule this is, named as typed, where profiles are set
   * up: the profile the list on screen is for, so nothing while one loads
   * (#46). Where the profile select can't be read when the tab opens, that's
   * the profile the tab falls back to; if it can't be read later, it's the
   * last one read.
   * Not "the room follows it": with no schedule of its own in the active
   * profile, a room follows the default profile's.
   */
  _renderHeader() {
    return !this.hass || !this._listProfile || !Yo(this.hass) ? A : v`<div class="header">
      <span class="profile-label">Schedule: ${this._listProfile}</span>
    </div>`;
  }
  /**
   * Whether this list is the one in force: the room's own schedule (not a
   * shared one) for the active profile, with changes in it (without, the
   * room follows the default profile's schedule, or its own range). Where
   * the profile select can't be read, the list shown may not be the active
   * profile's, so it's only taken as in force without a profile manager at
   * all. While a change of profile or room loads the new list, there's
   * none on screen.
   */
  _listInForce() {
    if (!this.hass || !this.entities || this._transitions.length === 0 || Zo(this.hass, this.entities) !== !0) return !1;
    const e = ss(this.hass), t = e ? this.hass.states[e] : void 0;
    return Pr(t) ? t.state === this._listProfile : !Yo(this.hass);
  }
  /** The range in force now, from the integration's entities, and why it
   *  differs from the schedule's where that can be told; the schedule's
   *  next change, where a schedule sets the range (its place kept while its
   *  words, or whether a schedule sets the range, can't be read); and
   *  whether the room follows a shared schedule. */
  _renderNow() {
    if (!this.hass || !this.entities) return A;
    const e = yd(this.hass, this.entities, this._now), t = this._scheduled === !0, n = t ? xd(this.hass, this.entities, this._now) : null, i = Zo(this.hass, this.entities) === !1, o = wd(this.hass, this.entities);
    return v`
      <div class="now-line">${e ? ol(e) : A}</div>
      ${t ? v`<div class="next-change">${n ? ol(n) : A}</div>` : A}
      ${i ? v`<div class="shared-note">
            This room follows ${o ? `“${o}”, a shared schedule` : "a shared schedule"}.
            The changes below are this room’s own, not the ones in force.
          </div>` : A}
    `;
  }
  _renderList(e) {
    if (this._transitions.length === 0)
      return v`<div class="empty">
        ${this._editingList ? "No changes yet. Use “Add a change” to create one." : "No changes yet."}
      </div>`;
    const t = e ? _d(this._transitions, tl(this._now, this.hass)) : null, n = vd(this._transitions);
    return v`
      <ul class="list" role="list">
        ${fd(
      this._transitions,
      // By its time, so a change keeps its own row, and focus with it,
      // as others come and go (#158).
      (i) => i.at,
      (i, o) => this._confirmingDeleteAt === i.at ? this._renderConfirmRow(i) : this._editingList ? this._renderRow(i, o === t, n[o]) : this._renderReadRow(i, o === t, n[o])
    )}
      </ul>
    `;
  }
  _tags(e, t) {
    return v`${e ? v`<span class="tag current">Current</span>` : A}
    ${t ? v`<span class="tag same">Same as before</span>` : A}`;
  }
  _renderReadRow(e, t, n) {
    return v`
      <li
        class="row read ${t ? "current" : ""}"
        role="listitem"
        data-at=${e.at}
        aria-current=${t ? "true" : A}
      >
        <span class="at">${Bs(e.at, this.hass)}</span>
        <span class="band">${Et(e)}</span>
        ${this._tags(t, n)}
      </li>
    `;
  }
  _renderRow(e, t, n) {
    const i = Bs(e.at, this.hass), o = [
      `Edit the ${i} change, ${at(e.low)} to ${at(e.high)} degrees`,
      t ? "current" : "",
      n ? "same as before" : ""
    ].filter(Boolean).join(", ");
    return v`
      <li
        class="row ${t ? "current" : ""}"
        role="listitem"
        tabindex="0"
        data-at=${e.at}
        aria-label=${o}
        aria-current=${t ? "true" : A}
        @click=${this._onRowClicked(e)}
        @keydown=${this._onRowKeydown(e)}
      >
        <span class="at">${i}</span>
        <span class="band">${Et(e)}</span>
        ${this._tags(t, n)}
        <span class="actions">
          <button
            class="button secondary"
            aria-label="Edit the ${i} change"
            @click=${this._onEditClicked(e)}
          >
            Edit
          </button>
          <button
            class="button danger"
            aria-label="Delete the ${i} change"
            @click=${this._onDeleteClicked(e)}
          >
            Delete
          </button>
        </span>
      </li>
    `;
  }
  _renderConfirmRow(e) {
    const t = `Delete the ${Bs(e.at, this.hass)} change?`;
    return v`
      <li
        class="row confirm"
        role="alertdialog"
        aria-label=${t}
        @keydown=${this._onConfirmKeydown}
      >
        <span class="confirm-text">${t}</span>
        <span class="actions">
          <button class="button secondary" @click=${this._onCancelDelete}>Cancel</button>
          <button class="button danger" @click=${this._onConfirmDelete}>Delete</button>
        </span>
      </li>
    `;
  }
};
We.styles = [
  Ge,
  ko,
  Ce`
      :host {
        display: block;
        padding: var(--cb-gap-md);
      }
      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        margin-bottom: var(--cb-gap-sm);
      }
      .profile-label {
        font-size: 13px;
        color: var(--cb-text-secondary);
        overflow-wrap: anywhere;
      }
      .loading {
        text-align: center;
        padding: var(--cb-gap-lg);
        color: var(--cb-text-secondary);
        font-size: 13px;
      }
      .error {
        margin-top: var(--cb-gap-sm);
      }
      .list-toolbar {
        display: flex;
        justify-content: flex-end;
        margin: var(--cb-gap-md) 0 var(--cb-gap-sm);
      }
      .list {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .row {
        display: flex;
        /* A row with its tags and buttons wraps on a phone rather than
           widening the dialog. */
        flex-wrap: wrap;
        align-items: center;
        gap: var(--cb-gap-sm);
        font-size: 13px;
        padding: 8px 8px;
        border-radius: 6px;
        /* Explicit color — without this, .list li inherits the host's
           ambient color which in HA dark theme can resolve dark-on-dark.
           The v0.8.x bug. */
        color: var(--cb-text-primary);
        cursor: pointer;
      }
      .row:hover,
      .row:focus-visible {
        background: var(--cb-track-bg);
        outline: none;
      }
      .row:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 1px;
      }
      .row .at {
        font-variant-numeric: tabular-nums;
        font-weight: 500;
        color: var(--cb-text-primary);
        min-width: 48px;
      }
      .row .band {
        color: var(--cb-text-secondary);
        flex: 1;
        white-space: nowrap;
      }
      .row .actions {
        display: flex;
        gap: 4px;
        margin-inline-start: auto;
      }
      .row.confirm {
        background: var(--cb-track-bg);
        cursor: default;
      }
      .row.confirm .confirm-text {
        flex: 1;
        color: var(--cb-text-primary);
      }
      /* Buttons — copied from transition-edit-dialog.ts conventions so the
         list buttons match the dialog buttons visually. */
      .button {
        font: inherit;
        font-size: 13px;
        padding: 6px 12px;
        /* WCAG 2.5.5: 44×44 minimum touch target on action buttons. */
        min-height: 44px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid transparent;
        cursor: pointer;
      }
      .button:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 1px;
      }
      .button.primary {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #ffffff);
      }
      .button.secondary {
        background: transparent;
        border-color: var(--divider-color, #cccccc);
        color: var(--cb-text-primary);
      }
      .button.danger {
        background: transparent;
        color: var(--error-color, #b71c1c);
        border-color: var(--divider-color, #cccccc);
      }
      /* Each two lines' height, whether its words take one or two, so a
         reason coming or going, or a time changing, as HA updates doesn't
         move the chart and list below (#47; as the Now tab's status, #55).
         Its own line height, so two lines are exactly that in any engine. */
      .now-line,
      .next-change {
        line-height: 1.35;
        min-height: 2.7em;
      }
      .now-line {
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      /* A time or a range kept on one line (#66). */
      .whole {
        white-space: nowrap;
      }
      .next-change {
        font-size: 13px;
        color: var(--cb-text-secondary);
      }
      .profile-notice {
        margin-bottom: var(--cb-gap-sm);
        /* A profile's name can be long and unbroken. */
        overflow-wrap: anywhere;
        padding: var(--cb-gap-sm);
        border-radius: 6px;
        background: var(--cb-track-bg);
        color: var(--cb-text-primary);
        font-size: 13px;
        line-height: 1.35;
      }
      .shared-note {
        margin-top: 4px;
        font-size: 12px;
        line-height: 1.35;
        color: var(--cb-text-secondary);
      }
      .list-toolbar {
        gap: var(--cb-gap-sm);
      }
      /* Read first: rows aren't buttons until "Edit schedule". */
      .row.read {
        cursor: default;
      }
      .row.read:not(.current):hover {
        background: none;
      }
      .row.current {
        box-shadow: inset 3px 0 0 var(--cb-accent, var(--primary-color, #03a9f4));
        background: var(--cb-track-bg);
      }
      /* The bar at the row's start, in right-to-left too (#109). */
      .row.current:dir(rtl) {
        box-shadow: inset -3px 0 0 var(--cb-accent, var(--primary-color, #03a9f4));
      }
      /* On the highlight, secondary text would be too faint. */
      .row.current .band,
      .row.current .tag {
        color: var(--cb-text-primary);
      }
      .tag {
        flex: none;
        padding: 2px 8px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid var(--divider-color, #cccccc);
        font-size: 11px;
        color: var(--cb-text-secondary);
      }
      .tag.current {
        border-color: var(--cb-accent, var(--primary-color, #03a9f4));
        color: var(--cb-text-primary);
      }
      .empty {
        text-align: center;
        padding: var(--cb-gap-lg);
        color: var(--cb-text-secondary);
        font-size: 13px;
      }
    `
];
Ze([
  M({ attribute: !1 })
], We.prototype, "hass", 2);
Ze([
  M({ type: String })
], We.prototype, "zone", 2);
Ze([
  M({ attribute: !1 })
], We.prototype, "entities", 2);
Ze([
  W()
], We.prototype, "_editingList", 2);
Ze([
  W()
], We.prototype, "_now", 2);
Ze([
  W()
], We.prototype, "_profile", 2);
Ze([
  W()
], We.prototype, "_listProfile", 2);
Ze([
  W()
], We.prototype, "_listZone", 2);
Ze([
  W()
], We.prototype, "_profileNotice", 2);
Ze([
  W()
], We.prototype, "_transitions", 2);
Ze([
  W()
], We.prototype, "_loading", 2);
Ze([
  W()
], We.prototype, "_error", 2);
Ze([
  W()
], We.prototype, "_mode", 2);
Ze([
  W()
], We.prototype, "_editing", 2);
Ze([
  W()
], We.prototype, "_confirmingDeleteAt", 2);
We = Ze([
  Ve("comfort-band-schedule-tab")
], We);
function ol(e) {
  return e.map(
    (t, n) => typeof t == "string" ? t : typeof e[n - 1] == "object" ? v`<wbr /><span class="whole">${t.whole}</span>` : v`<span class="whole">${t.whole}</span>`
  );
}
function sl(e) {
  const t = ss(e);
  if (!t) return null;
  const n = e.states[t];
  return !n || (n.state === "unavailable" || n.state === "unknown") && n.attributes.default_profile === void 0 ? null : n.state;
}
function rl(e, t) {
  return `The active profile is “${t}”, so your change to the “${e}” schedule wasn’t saved.`;
}
const al = "This card now shows a different room, so your change wasn’t saved.", Ed = "This change isn’t in the schedule now. It may have been moved or deleted somewhere else. Cancel to see the schedule.";
function Dd(e) {
  return e.length === 0 ? 19 : e[e.length - 1].low;
}
function Md(e) {
  return e.length === 0 ? 22 : e[e.length - 1].high;
}
var Nd = Object.defineProperty, Pd = Object.getOwnPropertyDescriptor, Ii = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? Pd(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && Nd(t, n, o), o;
};
const zd = 1e3, Od = 15e3, $i = (e, t, n) => ({
  kind: "switch",
  field: e,
  title: t,
  desc: n
}), At = (e, t, n) => ({
  kind: "number",
  field: e,
  title: t,
  desc: n
}), Qs = (e, t, n, i) => ({ kind: "select", field: e, title: t, desc: n, label: i }), Nc = (e) => e, Fd = {
  comfort: {
    main: [
      $i(
        "useApparentTemperature",
        "Use “feels like”",
        "When on, heating and cooling go by the humidity-adjusted “feels like” temperature instead of the room’s own reading. Falls back to the room’s reading automatically if the humidity sensor is unavailable."
      ),
      At(
        "deadbandBelow",
        "Heating starts below the range by",
        "How far below the range the room may drop before heating starts; heating stops at the bottom of the range. Learning can start or stop it early, or hold off. Predictive control, while it’s planning, doesn’t use this, and heats towards the top of the range."
      ),
      At(
        "deadbandAbove",
        "Cooling starts above the range by",
        "How far above the range the room may rise before cooling starts; cooling stops at the top of the range. Learning can start or stop it early, or hold off. Predictive control, while it’s planning, doesn’t use this, and cools towards the bottom of the range."
      ),
      At(
        "bandRampMinutes",
        "Ease schedule changes over",
        "Spreads each change of range over this long, centred on its time, instead of changing all at once. 0 changes at once."
      ),
      At(
        "overrideHours",
        "Adjustments made elsewhere last",
        "How long an adjustment lasts when it’s started without a length: from the device page, or an automation that doesn’t give one. Warmer, Cooler and the exact range here set their own length."
      )
    ]
  },
  automation: {
    main: [
      $i(
        "enabled",
        "Control this room",
        "When off, this room still works out what it would do but sends nothing to the unit, and the Now tab says it’s paused."
      ),
      $i(
        "learningEnabled",
        "Learning",
        "Uses what this room has learned about how quickly it warms and cools to time heating and cooling: starting early rather than waiting for the room to get too cold or warm, stopping early so it doesn’t overshoot, and holding off while it’s already heading back on its own. Predictive control needs this on too. While it’s off, the room keeps recording readings."
      ),
      $i(
        "mpcEnabled",
        "Predictive control",
        "Plans heating and cooling ahead, from what the room has learned and the schedule coming up. Needs Learning on. It plans only while it has recent enough readings of how this room warms and cools, usually after a few hours of normal running."
      )
    ],
    fine: [
      At(
        "lookaheadMinutes",
        "Look ahead by",
        "How far ahead learning projects the room’s temperature, to start or stop early, or hold off."
      ),
      At(
        "passiveTolerance",
        "Let it drift back within",
        "How far outside the range the room may be for learning to let it drift back on its own, rather than heat or cool."
      ),
      At(
        "mpcHorizonMinutes",
        "Plan ahead by",
        "How far ahead predictive control plans, schedule changes included."
      ),
      At(
        "minCycleMinutes",
        "Repeat a command no sooner than",
        "The least time before the unit is sent the same command again, such as a new setting while it’s already heating."
      ),
      At(
        "crossModeMinMinutes",
        "Switch between heating and cooling no sooner than",
        "The least time between heating and then cooling, or the other way round."
      )
    ]
  },
  fan: {
    main: [
      $i(
        "fanControlEnabled",
        "Fan control",
        "Sets the unit’s fan by what it’s doing, using the two choices below. Nothing changes until one is chosen."
      ),
      Qs(
        "activeFanMode",
        "Fan while heating or cooling",
        "The fan speed while the unit is working. Peak saving can leave it as it is during a peak.",
        ll
      ),
      Qs(
        "idleFanMode",
        "Fan while idle",
        "The fan speed while the unit isn’t heating or cooling. A quiet one stops air rushing round at full speed.",
        ll
      )
    ]
  },
  peak: {
    main: [
      $i(
        "peakSavingEnabled",
        "Peak saving",
        "Runs heating and cooling less in expensive power times. During one, the range widens, so the room drifts further before heating or cooling starts. Ahead of one that’s announced, the room can be warmed or cooled a little within its range. An adjustment in force sets both aside. Needs a peak entity chosen under Settings → Devices & Services → Comfort Band → Configure."
      ),
      At(
        "peakHeatOffset",
        "Relax the bottom of the range by",
        "How far the bottom of the range drops during a peak; heating still starts the usual amount below it. Ahead of one, up to how far the bottom rises to warm the room first."
      ),
      At(
        "peakCoolOffset",
        "Relax the top of the range by",
        "How far the top of the range rises during a peak; cooling still starts the usual amount above it. Ahead of one, up to how far the top falls to cool the room first."
      ),
      At(
        "peakPreconditionMinutes",
        "Prepare ahead by",
        "How long before an announced peak to warm or cool the room. 0 doesn’t prepare."
      )
    ]
  },
  schedules: {
    main: [
      Qs(
        "scheduleAssignment",
        "Follows",
        "Which schedule sets this room’s range: its own, or one shared with other rooms. The Schedule tab shows and changes the room’s own schedule, even while it follows a shared one.",
        Nc
      )
    ]
  }
}, Hd = {
  fan: { what: "Fan control needs", since: "v0.13.0" },
  peak: { what: "Peak saving needs", since: "v0.24.0" },
  schedules: { what: "Choosing a shared schedule needs", since: "v0.14.0" }
};
function ll(e) {
  if (e === "(none)") return "Leave as it is";
  const t = e.replace(/[-_]/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function Jo(e) {
  const t = String(e), n = t.indexOf(".");
  return n < 0 ? 0 : t.length - n - 1;
}
function Ld(e, t) {
  return Math.max(Jo(t), Jo(Number(e.toFixed(3))));
}
function ki(e) {
  const t = typeof e == "number" ? e : Number.parseFloat(String(e));
  return Number.isFinite(t) ? t : null;
}
let kn = class extends Te {
  constructor() {
    super(...arguments), this.section = "comfort", this._pending = {}, this._error = null, this._timers = /* @__PURE__ */ new Map(), this._settling = /* @__PURE__ */ new Map(), this._chain = Promise.resolve(), this._onToggle = (e) => {
      if (this._pending[e] !== void 0) return;
      const t = !this._isOn(e);
      this._pending = { ...this._pending, [e]: t }, this._error = null, this._send(e, t, "switch", t ? "turn_on" : "turn_off", {});
    };
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    for (const [e, t] of this._timers) {
      clearTimeout(t), this._timers.delete(e);
      const n = this._pending[e];
      typeof n == "number" && this._send(e, n, "number", "set_value", { value: n });
    }
    for (const e of [...this._settling.keys()]) this._drop(e);
  }
  /** A value that has gone through shows until HA's state for its entity
   *  changes, then HA's state shows: the value sent, or what HA made of it. */
  willUpdate() {
    var e;
    for (const [t, { baseline: n }] of [...this._settling])
      ((e = this.hass) == null ? void 0 : e.states[t]) !== n && this._drop(t);
  }
  _entity(e) {
    var n;
    const t = (n = this.entities) == null ? void 0 : n[e];
    return typeof t == "string" ? t : null;
  }
  /** Sends a call for the value shown, after the ones before it. Refused,
   *  the value in force shows again; through, the value shows until HA
   *  reports it. A newer tap or choice made meanwhile keeps showing. */
  _send(e, t, n, i, o) {
    const s = this.hass;
    if (!s) return;
    const r = () => this._pending[e] === t && !this._timers.has(e);
    this._chain = this._chain.then(() => s.callService(n, i, { entity_id: e, ...o })).then(
      () => {
        var l;
        ((l = this._error) == null ? void 0 : l.entityId) === e && (this._error = null), r() && (this._reported(e, t) || !this.isConnected ? this._drop(e) : this._settle(e));
      },
      (l) => {
        this._error = {
          entityId: e,
          message: Mi("That setting couldn’t be changed", l)
        }, r() && this._drop(e);
      }
    );
  }
  /** Whether HA's state for the entity already says the value. */
  _reported(e, t) {
    var i, o;
    const n = (o = (i = this.hass) == null ? void 0 : i.states[e]) == null ? void 0 : o.state;
    return typeof t == "boolean" ? n === (t ? "on" : "off") : typeof t == "number" ? Number.parseFloat(n ?? "") === t : n === t;
  }
  /** Keeps a value that has gone through showing until HA's state for its
   *  entity changes, or for SETTLE_MS at most. */
  _settle(e) {
    var t;
    this._stopSettling(e), this._settling.set(e, {
      baseline: (t = this.hass) == null ? void 0 : t.states[e],
      timer: setTimeout(() => this._drop(e), Od)
    });
  }
  _stopSettling(e) {
    const t = this._settling.get(e);
    t && clearTimeout(t.timer), this._settling.delete(e);
  }
  /** Shows HA's value again. */
  _drop(e) {
    if (this._stopSettling(e), this._pending[e] === void 0) return;
    const t = { ...this._pending };
    delete t[e], this._pending = t;
  }
  _isOn(e) {
    var n, i;
    const t = this._pending[e];
    return typeof t == "boolean" ? t : ((i = (n = this.hass) == null ? void 0 : n.states[e]) == null ? void 0 : i.state) === "on";
  }
  _onStep(e, t) {
    var $;
    const n = ($ = this.hass) == null ? void 0 : $.states[e];
    if (!n) return;
    const i = ki(n.attributes.step) ?? 1, o = ki(n.attributes.min) ?? -1 / 0, s = ki(n.attributes.max) ?? 1 / 0, r = this._pending[e], l = typeof r == "number" ? r : Number.parseFloat(n.state), h = Number.isFinite(o) ? o : 0, u = (l - h) / i, g = t > 0 ? Math.floor(u + 1e-9) + 1 : Math.ceil(u - 1e-9) - 1, p = Math.max(Jo(i), Jo(h)), b = Math.min(s, Math.max(o, Number((h + g * i).toFixed(p))));
    this._pending = { ...this._pending, [e]: b }, this._error = null, this._stopSettling(e);
    const w = this._timers.get(e);
    w !== void 0 && clearTimeout(w), this._timers.set(
      e,
      setTimeout(() => {
        this._timers.delete(e), this._send(e, b, "number", "set_value", { value: b });
      }, zd)
    );
  }
  _onChoose(e, t) {
    this._pending = { ...this._pending, [e]: t }, this._error = null, this._stopSettling(e), this._send(e, t, "select", "select_option", { option: t });
  }
  render() {
    if (!this.hass || !this.entities) return A;
    const { main: e, fine: t = [] } = Fd[this.section], n = (h) => h.filter((u) => this._entity(u.field) !== null), i = n(e), o = n(t), s = e.length + t.length - i.length - o.length, r = i.length + o.length === 0, l = Hd[this.section];
    return v`
      ${this._error ? Kn(this._error.message) : A}
      ${this.section === "peak" ? this._renderStatus(rd(this.hass, this.entities, Date.now()), "peak") : A}
      ${i.map((h) => this._renderSetting(h))}
      ${this.section === "comfort" ? v`${this._renderHumidity()}
          ${this._renderStatus(od(this.hass, this.entities), "source")}` : A}
      ${this.section === "automation" ? this._renderStatus(nd(this.hass, this.entities), "readiness") : A}
      ${o.length ? v`<details class="fine">
            <summary>Fine-tuning <span class="fine-summary">Timings and tolerances</span></summary>
            ${o.map((h) => this._renderSetting(h))}
          </details>` : A}
      ${r ? v`<div class="upgrade-hint">
            ${l ? v`${l.what} the <code>comfort_band</code> integration ${l.since} or
                  later, with its entities turned on.` : v`These settings’ entities are turned off. Turn them on from this room’s device
                page, under Settings → Devices &amp; Services.`}
          </div>` : s > 0 ? v`<div class="note">
              Some settings aren’t shown: they need a newer <code>comfort_band</code>, or their
              entities are turned off.
            </div>` : A}
    `;
  }
  _renderSetting(e) {
    const t = this._entity(e.field);
    switch (e.kind) {
      case "switch":
        return this._renderToggle({
          entityId: t,
          field: e.field,
          title: e.title,
          desc: v`${e.desc}`
        });
      case "number":
        return this._renderNumber(t, e);
      case "select":
        return this._renderSelect(t, e);
    }
  }
  /** What the integration is doing, beside the settings it explains. */
  _renderStatus(e, t) {
    return e ? v`
      <div class="row" data-status=${t}>
        <div class="row-label">
          <div class="title">${e.title}</div>
          <div class="desc">${e.desc}</div>
        </div>
        <div class="info-value">${e.value}</div>
      </div>
    ` : A;
  }
  _renderHumidity() {
    const e = this.entities.roomTemperature, t = e !== null ? this.hass.states[e] : void 0, n = t !== void 0 && t.state !== "unavailable", i = n ? yc(this.hass, e) : null, o = t === void 0 ? "Can’t be read" : n ? i ? this._sensorText(i) : "Not configured" : "Can’t be read right now";
    return v`
      <div class="row">
        <div class="row-label">
          <div class="title">Humidity sensor</div>
          <div class="desc">${t === void 0 ? "It’s read from this room’s Room temperature sensor, which is turned off. Turn it on from this room’s device page, under Settings → Devices & Services." : `${n ? i ? "Change it" : "Set one up" : "Set"} under Settings → Devices & Services → Comfort Band → Configure.`}</div>
        </div>
        <div class="info-value ${i ? "" : "unconfigured"}">${o}</div>
      </div>
    `;
  }
  /** "Bedroom humidity · 54%": the sensor's own name and reading, not its
   *  ID, the reading as HA formats it where the frontend can. */
  _sensorText(e) {
    const t = this.hass.states[e];
    if (!t) return e;
    const n = typeof t.attributes.friendly_name == "string" && t.attributes.friendly_name ? t.attributes.friendly_name : e, i = Number.parseFloat(t.state);
    if (!Number.isFinite(i)) return `${n} · no reading`;
    if (this.hass.formatEntityState) return `${n} · ${this.hass.formatEntityState(t)}`;
    const o = typeof t.attributes.unit_of_measurement == "string" ? t.attributes.unit_of_measurement : "";
    return `${n} · ${t.state}${o ? ` ${o}` : ""}`;
  }
  _renderNumber(e, t) {
    const n = this.hass.states[e], i = ki(n == null ? void 0 : n.attributes.step) ?? 1, o = ki(n == null ? void 0 : n.attributes.min), s = ki(n == null ? void 0 : n.attributes.max), r = typeof (n == null ? void 0 : n.attributes.unit_of_measurement) == "string" ? n.attributes.unit_of_measurement : "", l = this._pending[e], h = typeof l == "number" ? l : Number.parseFloat((n == null ? void 0 : n.state) ?? ""), u = Number.isFinite(h), g = u ? `${h.toFixed(Ld(h, i))}${r ? ` ${r}` : ""}` : "—", p = `t-${t.field}`, b = !u || o !== null && h <= o, w = !u || s !== null && h >= s;
    return v`
      <div class="row num" data-setting=${t.field}>
        <div class="row-label">
          <div class="title" id=${p}>${t.title}</div>
          <div class="desc">${t.desc}</div>
        </div>
        <div class="stepper" role="group" aria-labelledby=${p}>
          <button
            class="step"
            type="button"
            aria-label="Decrease"
            aria-disabled=${b ? "true" : "false"}
            @click=${() => !b && this._onStep(e, -1)}
          >
            −
          </button>
          <output class="value" aria-live="polite">${g}</output>
          <button
            class="step"
            type="button"
            aria-label="Increase"
            aria-disabled=${w ? "true" : "false"}
            @click=${() => !w && this._onStep(e, 1)}
          >
            +
          </button>
        </div>
      </div>
    `;
  }
  _renderSelect(e, t) {
    const n = this.hass.states[e], i = Array.isArray(n == null ? void 0 : n.attributes.options) ? n.attributes.options.filter((g) => typeof g == "string") : [], o = this._pending[e], s = typeof o == "string" ? o : (n == null ? void 0 : n.state) ?? "", r = `t-${t.field}`, l = (n == null ? void 0 : n.state) === "unavailable" || i.length === 0, h = i.includes(s), u = t.label ?? Nc;
    return v`
      <div class="row pick" data-setting=${t.field}>
        <div class="row-label">
          <div class="title" id=${r}>${t.title}</div>
          <div class="desc">${t.desc}</div>
        </div>
        <select
          class="choice"
          aria-labelledby=${r}
          ?disabled=${l}
          @change=${(g) => this._onChoose(e, g.target.value)}
        >
          ${h && !l ? A : v`<option value="" disabled .selected=${!0}>
                ${l ? "Unavailable" : "—"}
              </option>`}
          ${i.map(
      (g) => v`<option value=${g} .selected=${!l && g === s}>
                ${u(g)}
              </option>`
    )}
        </select>
      </div>
    `;
  }
  _renderToggle(e) {
    var o;
    const t = this._isOn(e.entityId), n = this._pending[e.entityId] !== void 0, i = (o = this.hass.states[e.entityId]) == null ? void 0 : o.state;
    return i !== "on" && i !== "off" ? v`
        <div class="row" data-setting=${e.field}>
          <div class="row-label">
            <div class="title">${e.title}</div>
            <div class="desc">${e.desc}</div>
          </div>
          <div class="info-value unconfigured">
            ${i === void 0 || i === "unavailable" ? "Unavailable" : "Unknown"}
          </div>
        </div>
      ` : v`
      <div class="row" data-setting=${e.field}>
        <div class="row-label">
          <div class="title">${e.title}</div>
          <div class="desc">${e.desc}</div>
        </div>
        <button
          class="toggle"
          role="switch"
          aria-checked=${t ? "true" : "false"}
          aria-disabled=${n ? "true" : "false"}
          aria-label=${e.title}
          @click=${n ? null : () => this._onToggle(e.entityId)}
        >
          <span class="knob"></span>
        </button>
      </div>
    `;
  }
};
kn.styles = [
  Ge,
  ko,
  Ce`
      :host {
        display: block;
      }
      .row {
        display: flex;
        align-items: flex-start;
        gap: var(--cb-gap-md);
        padding: var(--cb-gap-sm) 0;
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
      }
      .row:last-of-type {
        border-bottom: none;
      }
      .row-label {
        flex: 1;
        min-width: 0;
      }
      .row-label .title {
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      .row-label .desc {
        margin-top: 4px;
        /* An entity ID named in it wraps rather than widening the dialog. */
        overflow-wrap: anywhere;
        font-size: 12px;
        color: var(--cb-text-secondary);
        line-height: 1.35;
      }
      /* WCAG 2.5.5: 44x44 minimum tap target on the toggle. */
      .toggle {
        position: relative;
        flex: 0 0 auto;
        width: 52px;
        min-height: 44px;
        padding: 0;
        border: none;
        border-radius: var(--cb-radius-pill);
        background: var(--cb-track-bg);
        cursor: pointer;
      }
      .toggle:hover:not([aria-disabled='true']) {
        filter: brightness(0.92);
      }
      .toggle:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      .toggle[aria-checked='true'] {
        background: var(--cb-accent, var(--primary-color, #03a9f4));
      }
      /* The knob starts at the switch's start and moves to its end when on,
         mirrored in right-to-left, as phone switches do (#109). */
      .toggle .knob {
        position: absolute;
        top: 50%;
        inset-inline-start: 4px;
        width: 24px;
        height: 24px;
        margin-top: -12px;
        border-radius: 50%;
        background: #ffffff;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
        transition: inset-inline-start 0.15s ease;
      }
      .toggle[aria-checked='true'] .knob {
        inset-inline-start: 24px;
      }
      .toggle[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      /* Forced colours (a Windows contrast theme) give the track and the
         knob the page's colour, and neither has a border, so the whole
         switch vanished (#88). There it's drawn in the theme's button
         colours, a track edged and a knob in its text colour; on, the track
         is filled with the selection colour, the knob in that colour's
         text. Opted out, as #73's buttons, every colour is its own, the
         focus ring Highlight as forced colours make the others'. The edge
         is an inset shadow: a border would take room inside the button,
         rounded to whole device pixels, and move the knob. */
      @media (forced-colors: active) {
        .toggle {
          forced-color-adjust: none;
          background: ButtonFace;
          box-shadow: inset 0 0 0 2px ButtonText;
        }
        .toggle:focus-visible {
          outline-color: Highlight;
        }
        .toggle[aria-checked='true'] {
          background: Highlight;
          box-shadow: none;
        }
        .toggle .knob {
          background: ButtonText;
          box-shadow: none;
        }
        .toggle[aria-checked='true'] .knob {
          background: HighlightText;
        }
        /* Hovered, a switch's cue is a filter, which barely showed in
           forced colours (#96). There its edge takes the other state's
           colour instead: off, the selection colour; on, the button text
           colour. Not the selection colour's text: many themes make it the
           page's colour, so at the edge it would only make the switch look
           smaller. No filter, so the colours stay the theme's. Only the
           2 px inset edge changes: nothing moves or changes size. */
        .toggle:hover:not([aria-disabled='true']) {
          filter: none;
          box-shadow: inset 0 0 0 2px Highlight;
        }
        .toggle[aria-checked='true']:hover:not([aria-disabled='true']) {
          box-shadow: inset 0 0 0 2px ButtonText;
        }
      }
      .info-value {
        /* A long name or ID wraps rather than squeezing the label out. */
        max-width: 55%;
        overflow-wrap: anywhere;
        font-size: 13px;
        color: var(--cb-text-primary);
        text-align: end;
      }
      .info-value.unconfigured {
        font-style: italic;
        color: var(--cb-text-secondary);
      }
      .error {
        margin-bottom: var(--cb-gap-sm);
      }
      .upgrade-hint {
        margin-top: var(--cb-gap-md);
        font-size: 12px;
        color: var(--cb-text-secondary);
        text-align: center;
      }
      .upgrade-hint code {
        font-family: ui-monospace, SFMono-Regular, monospace;
        font-size: 11px;
      }
      /* A stepper too wide to leave its title room goes below it. */
      .row.num {
        flex-wrap: wrap;
      }
      .row.num .row-label {
        flex: 1 1 12em;
      }
      .stepper {
        display: flex;
        align-items: center;
        flex: 0 0 auto;
        gap: 2px;
        margin-inline-start: auto;
      }
      /* WCAG 2.5.5: 44x44 targets on the steppers too. */
      .step {
        width: 44px;
        height: 44px;
        padding: 0;
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: var(--cb-radius-pill);
        background: transparent;
        color: var(--cb-text-primary);
        font: inherit;
        font-size: 20px;
        line-height: 1;
        cursor: pointer;
      }
      .step:focus-visible,
      .choice:focus-visible,
      summary:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      .step[aria-disabled='true'] {
        opacity: 0.4;
        cursor: default;
      }
      .value {
        min-width: 4.5em;
        text-align: center;
        font-size: 14px;
        font-variant-numeric: tabular-nums;
        color: var(--cb-text-primary);
      }
      /* A choice too wide to sit beside its title goes below it. */
      .row.pick {
        flex-wrap: wrap;
      }
      .row.pick .row-label {
        flex: 1 1 12em;
      }
      /* WCAG 2.5.5: 44px tall. WebKit's own menu button ignores the height and
         the border, so it's drawn here, chevron included. */
      .choice {
        flex: 0 1 auto;
        max-width: 100%;
        min-height: 44px;
        margin-inline-start: auto;
        padding: 0 28px 0 10px;
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: 8px;
        -webkit-appearance: none;
        appearance: none;
        background-color: var(--card-background-color, #ffffff);
        background-image:
          linear-gradient(45deg, transparent 50%, var(--cb-text-secondary) 50%),
          linear-gradient(135deg, var(--cb-text-secondary) 50%, transparent 50%);
        background-position:
          calc(100% - 15px) 50%,
          calc(100% - 10px) 50%;
        background-size: 5px 5px;
        background-repeat: no-repeat;
        color: var(--cb-text-primary);
        font: inherit;
        /* iOS zooms the page into a select set smaller when it's tapped (#3). */
        font-size: 16px;
        text-overflow: ellipsis;
        /* With its own look, WebKit lets a long option's text out of the box. */
        overflow: hidden;
      }
      /* In right-to-left the arrow and the room for it move to the end
         together (#109). One rule for both: a browser without :dir() drops
         it whole and keeps them together on the right, as before. */
      .choice:dir(rtl) {
        padding: 0 10px 0 28px;
        background-position:
          10px 50%,
          15px 50%;
      }
      .choice:disabled {
        opacity: 0.6;
      }
      /* Forced colours (a Windows contrast theme) drop the arrow's
         gradients in Chromium, so nothing marked a choice as a drop-down
         (#112). There the browser's look is turned back on, so it draws
         its own arrow, in the theme's colours; the border, padding and
         focus ring stay the card's. */
      @media (forced-colors: active) {
        .choice {
          -webkit-appearance: auto;
          appearance: auto;
          background-image: none;
        }
      }
      .note {
        margin-top: var(--cb-gap-sm);
        font-size: 12px;
        color: var(--cb-text-secondary);
      }
      /* "Fine-tuning", folded inside Automation. */
      details.fine {
        margin-top: var(--cb-gap-sm);
        border-top: 1px solid var(--divider-color, #e0e0e0);
      }
      details.fine > summary {
        display: flex;
        align-items: center;
        min-height: 44px;
        list-style: none;
        cursor: pointer;
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      details.fine > summary::-webkit-details-marker {
        display: none;
      }
      /* Spaced on its words' side, and closed, pointing towards them, in
         right-to-left too (#108). */
      details.fine > summary::before {
        content: '';
        flex: none;
        width: 6px;
        height: 6px;
        margin-block: 0;
        margin-inline: 2px 8px;
        border-right: 2px solid var(--cb-text-secondary);
        border-bottom: 2px solid var(--cb-text-secondary);
        transform: rotate(-45deg);
        transition: transform 0.15s ease;
      }
      details.fine:not([open]) > summary:dir(rtl)::before {
        transform: rotate(135deg);
      }
      details.fine[open] > summary::before {
        transform: rotate(45deg);
      }
      details.fine .fine-summary {
        margin-inline-start: var(--cb-gap-sm);
        font-size: 12px;
        color: var(--cb-text-secondary);
      }
    `
];
Ii([
  M({ attribute: !1 })
], kn.prototype, "hass", 2);
Ii([
  M({ attribute: !1 })
], kn.prototype, "entities", 2);
Ii([
  M({ type: String })
], kn.prototype, "section", 2);
Ii([
  W()
], kn.prototype, "_pending", 2);
Ii([
  W()
], kn.prototype, "_error", 2);
kn = Ii([
  Ve("comfort-band-settings-tab")
], kn);
var Rd = Object.defineProperty, Id = Object.getOwnPropertyDescriptor, hn = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? Id(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && Rd(t, n, o), o;
};
let Rt = class extends Te {
  constructor() {
    super(...arguments), this.mode = "create", this.existingName = "", this.existingNames = [], this.busy = !1, this._name = "", this._description = "", this._error = null, this._onSave = () => {
      this.busy || this._validate() && this.dispatchEvent(
        new CustomEvent("dialog-save", {
          detail: { name: this._name.trim(), description: this._description.trim() },
          bubbles: !0,
          composed: !0
        })
      );
    }, this._onCancel = () => {
      this.busy || this.dispatchEvent(new CustomEvent("dialog-cancel", { bubbles: !0, composed: !0 }));
    }, this._onKey = (e) => {
      e.key === "Enter" ? (e.preventDefault(), this._onSave()) : e.key === "Escape" && (e.preventDefault(), this._onCancel());
    };
  }
  willUpdate(e) {
    (e.has("mode") || e.has("existingName")) && (this._name = this.mode === "rename" ? this.existingName : "", this._description = "", this._error = null);
  }
  updated(e) {
    (e.has("mode") || e.has("existingName")) && queueMicrotask(() => {
      var t, n;
      (t = this._nameInput) == null || t.focus(), (n = this._nameInput) == null || n.select();
    }), e.has("_error") && this._error && Fr(this.renderRoot);
  }
  _validate() {
    const e = this._name.trim();
    return e ? this.existingNames.some(
      (n) => n === e && !(this.mode === "rename" && n === this.existingName)
    ) ? (this._error = `Profile ${e} already exists.`, !1) : (this._error = null, !0) : (this._error = "Name cannot be empty.", !1);
  }
  _heading() {
    return this.mode === "create" ? "New profile" : this.mode === "clone" ? "Clone profile" : "Rename profile";
  }
  render() {
    return v`
      <h3>${this._heading()}</h3>
      ${this.mode === "clone" ? v`<p class="source">Copying schedules from <strong>${this.existingName}</strong>.</p>` : null}
      <label>
        Name
        <input
          name="name"
          type="text"
          autocomplete="off"
          spellcheck="false"
          maxlength="64"
          .value=${this._name}
          @input=${(e) => this._name = e.target.value}
          @keydown=${this._onKey}
        />
      </label>
      ${this.mode !== "rename" ? v`<label>
            Description (optional)
            <input
              name="description"
              type="text"
              autocomplete="off"
              spellcheck="false"
              maxlength="256"
              .value=${this._description}
              @input=${(e) => this._description = e.target.value}
              @keydown=${this._onKey}
            />
          </label>` : null}
      <div class="end">
        ${this._error ? Kn(this._error) : null}
        <div class="actions">
          <button class="button secondary" ?disabled=${this.busy} @click=${this._onCancel}>
            Cancel
          </button>
          <button class="button primary" ?disabled=${this.busy} @click=${this._onSave}>
            ${this.busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    `;
  }
};
Rt.styles = [
  Ge,
  ko,
  Ce`
      :host {
        display: block;
        padding: var(--cb-gap-md);
        background: var(--card-background-color, var(--primary-background-color, #ffffff));
        color: var(--cb-text-primary);
        border-radius: var(--cb-radius-card);
        /* color-scheme: light dark inherited from tokens. */
      }
      h3 {
        margin: 0 0 var(--cb-gap-md);
        font-size: 14px;
        font-weight: 500;
        color: var(--cb-text-primary);
      }
      .source {
        margin: 0 0 var(--cb-gap-md);
        font-size: 12px;
        color: var(--cb-text-secondary);
        /* Names a profile, as the error does: up to 64 characters, with
           maybe no space to wrap at (#150). */
        overflow-wrap: anywhere;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-bottom: var(--cb-gap-md);
        font-size: 12px;
        color: var(--cb-text-primary);
      }
      /* 44px tall (WCAG 2.5.5), and 16px type: iOS zooms the page into a
         field set smaller when it's focused (#3). */
      input {
        font: inherit;
        font-size: 16px;
        min-height: 44px;
        box-sizing: border-box;
        padding: 8px;
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: 6px;
        color: var(--cb-text-primary);
        background-color: var(
          --mdc-text-field-fill-color,
          var(--secondary-background-color, var(--card-background-color, #ffffff))
        );
        appearance: none;
        -webkit-appearance: none;
      }
      input::placeholder {
        color: var(--cb-text-secondary);
        opacity: 1;
      }
      input:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 1px;
      }
      .error {
        margin-bottom: var(--cb-gap-md);
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--cb-gap-sm);
      }
      .button {
        font: inherit;
        padding: 6px 12px;
        /* WCAG 2.5.5: 44×44 minimum touch target for the action buttons. */
        min-height: 44px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid transparent;
        cursor: pointer;
        font-size: 13px;
      }
      .button.primary {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #ffffff);
      }
      .button.secondary {
        background: transparent;
        border-color: var(--divider-color, #cccccc);
        color: var(--cb-text-primary);
      }
    `
];
hn([
  M({ type: String })
], Rt.prototype, "mode", 2);
hn([
  M({ type: String })
], Rt.prototype, "existingName", 2);
hn([
  M({ type: Array })
], Rt.prototype, "existingNames", 2);
hn([
  M({ type: Boolean })
], Rt.prototype, "busy", 2);
hn([
  W()
], Rt.prototype, "_name", 2);
hn([
  W()
], Rt.prototype, "_description", 2);
hn([
  W()
], Rt.prototype, "_error", 2);
hn([
  Li('input[name="name"]')
], Rt.prototype, "_nameInput", 2);
Rt = hn([
  Ve("profile-edit-dialog")
], Rt);
var jd = Object.defineProperty, Ud = Object.getOwnPropertyDescriptor, Cn = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? Ud(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && jd(t, n, o), o;
};
let Xt = class extends Te {
  constructor() {
    super(...arguments), this._mode = "list", this._target = null, this._openMenu = null, this._error = null, this._busy = !1, this._menuOpenedByKeyboard = !1, this._dialogTrigger = null, this._onDocumentClick = (e) => {
      if (this._openMenu === null) return;
      e.composedPath().some(
        (i) => {
          var o, s;
          return i instanceof HTMLElement && (((o = i.classList) == null ? void 0 : o.contains("menu")) || ((s = i.classList) == null ? void 0 : s.contains("overflow")));
        }
      ) || (this._openMenu = null);
    }, this._onDialogCancel = () => {
      this._busy || (this._mode = "list", this._target = null, this._error = null, this._restoreFocusAfterDialog());
    }, this._onDialogSave = async (e) => {
      if (!this.hass || this._busy) return;
      const { name: t, description: n } = e.detail, i = this._mode, o = this._target;
      this._busy = !0, this._error = null;
      try {
        if (i === "create")
          await Vu(this.hass, { name: t, description: n });
        else if (i === "clone" && o)
          await Gu(this.hass, { source: o, target: t, description: n });
        else if (i === "rename" && o)
          t !== o && await Ku(this.hass, { old: o, new: t });
        else
          return;
        this._mode = "list", this._target = null, this._error = null, this._restoreFocusAfterDialog();
      } catch (s) {
        this._error = Mi("Failed to save profile", s);
      } finally {
        this._busy = !1;
      }
    }, this._onConfirmDelete = async () => {
      if (!this.hass || !this._target || this._busy) return;
      const e = this._target;
      this._busy = !0, this._error = null, Fr(this.renderRoot);
      try {
        await qu(this.hass, { name: e }), this._mode = "list", this._target = null, this._error = null, this._restoreFocusAfterDialog();
      } catch (t) {
        this._error = Mi("Failed to delete profile", t);
      } finally {
        this._busy = !1;
      }
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("click", this._onDocumentClick, !0);
  }
  disconnectedCallback() {
    document.removeEventListener("click", this._onDocumentClick, !0), super.disconnectedCallback();
  }
  updated(e) {
    e.has("_openMenu") && this._openMenu !== null && this._menuOpenedByKeyboard && requestAnimationFrame(() => {
      var t, n;
      !this._menuOpenedByKeyboard || this._openMenu === null || (n = (t = this.shadowRoot) == null ? void 0 : t.querySelector('.menu button[role="menuitem"]:not([disabled])')) == null || n.focus();
    }), e.has("_mode") && this._mode === "confirm-delete" && requestAnimationFrame(() => {
      var t, n;
      (n = (t = this.shadowRoot) == null ? void 0 : t.querySelector(".confirm-delete")) == null || n.focus();
    });
  }
  _readState() {
    if (!this.hass) return null;
    const e = ss(this.hass);
    if (e === null) return null;
    const t = this.hass.states[e];
    if (!Pr(t)) return null;
    const n = t.attributes.options, i = Array.isArray(n) ? n.filter((g) => typeof g == "string") : [], o = typeof t.state == "string" ? t.state : "", s = t.attributes.default_profile, r = typeof s == "string" && !!s, l = r ? s : "home", h = t.attributes.descriptions, u = {};
    if (h && typeof h == "object" && !Array.isArray(h))
      for (const [g, p] of Object.entries(h))
        typeof p == "string" && (u[g] = p);
    return { options: i, active: o, defaultProfile: l, descriptions: u, crudAvailable: r };
  }
  _onSelect(e) {
    this.hass && Wu(this.hass, { profile: e }).catch(
      () => {
        var t;
        return (t = this.announce) == null ? void 0 : t.call(this, `Couldn’t switch to “${e}”. Try again.`);
      }
    );
  }
  _toggleMenu(e, t) {
    t.stopPropagation(), this._menuOpenedByKeyboard = this._openMenu !== e && t instanceof MouseEvent && t.detail === 0, this._openMenu = this._openMenu === e ? null : e;
  }
  /** Keyboard navigation inside the open overflow menu — Escape closes,
   *  ArrowUp/ArrowDown moves focus, satisfying ARIA's `role="menu"` contract. */
  _onMenuKeydown(e, t) {
    var r;
    if (e.key === "Tab") {
      this._openMenu = null, this._menuOpenedByKeyboard = !1;
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault(), e.stopPropagation(), this._openMenu = null, this._menuOpenedByKeyboard = !1, requestAnimationFrame(() => {
        var u, g;
        const l = (u = this.shadowRoot) == null ? void 0 : u.querySelectorAll("li[data-profile]"), h = l ? Array.from(l).find((p) => p.dataset.profile === t) : void 0;
        (g = h == null ? void 0 : h.querySelector(".overflow")) == null || g.focus();
      });
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault(), e.stopPropagation();
    const n = Array.from(
      e.currentTarget.querySelectorAll(
        'button[role="menuitem"]:not([disabled])'
      )
    );
    if (n.length === 0) return;
    const i = (r = this.shadowRoot) == null ? void 0 : r.activeElement, o = i ? n.indexOf(i) : -1;
    (e.key === "ArrowDown" ? n[(o + 1) % n.length] : n[(o - 1 + n.length) % n.length]).focus();
  }
  _onNew() {
    this._error = null, this._target = null, this._dialogTrigger = "__new__", this._mode = "create";
  }
  _onClone(e) {
    this._error = null, this._openMenu = null, this._target = e, this._dialogTrigger = e, this._mode = "clone";
  }
  _onRename(e) {
    this._error = null, this._openMenu = null, this._target = e, this._dialogTrigger = e, this._mode = "rename";
  }
  _onDelete(e) {
    this._error = null, this._openMenu = null, this._target = e, this._dialogTrigger = e, this._mode = "confirm-delete";
  }
  /** Restore focus to the element that opened the dialog. Called when
   *  the dialog dismisses (cancel or successful save). Best-effort —
   *  silently no-ops if the trigger element has been removed from the
   *  DOM (e.g. delete succeeded and the row is gone). */
  _restoreFocusAfterDialog() {
    const e = this._dialogTrigger;
    this._dialogTrigger = null, e !== null && requestAnimationFrame(() => {
      var i, o, s, r;
      if (e === "__new__") {
        (o = (i = this.shadowRoot) == null ? void 0 : i.querySelector(".new-profile")) == null || o.focus();
        return;
      }
      const t = (s = this.shadowRoot) == null ? void 0 : s.querySelectorAll("li[data-profile]"), n = t ? Array.from(t).find((l) => l.dataset.profile === e) : void 0;
      (r = n == null ? void 0 : n.querySelector(".overflow")) == null || r.focus();
    });
  }
  render() {
    if (!this.hass) return A;
    const e = this._readState();
    if (e === null)
      return Yo(this.hass) ? v`<div class="empty">
            Profiles aren't available right now. If the Comfort Band Profiles entry or its active
            profile entity is disabled, turn it back on under Settings → Devices &amp; Services.
          </div>` : v`<div class="empty">
            No profiles set up. Profiles are named sets of schedules, such as Home and Away, that
            every room switches between together. To use them, add Comfort Band again under Settings
            → Devices &amp; Services and choose “Set up profile manager”.
          </div>`;
    const { options: t, active: n, defaultProfile: i, descriptions: o, crudAvailable: s } = e;
    if (this._mode === "create" || this._mode === "clone" || this._mode === "rename")
      return v`
        ${this._error ? Kn(this._error) : null}
        <profile-edit-dialog
          .mode=${this._mode}
          .existingName=${this._target ?? ""}
          .existingNames=${t}
          .busy=${this._busy}
          @dialog-save=${this._onDialogSave}
          @dialog-cancel=${this._onDialogCancel}
        ></profile-edit-dialog>
      `;
    if (this._mode === "confirm-delete" && this._target) {
      const r = this._target === n;
      return v`
        <div
          class="confirm-delete"
          @keydown=${(l) => {
        l.key === "Escape" && !this._busy && (l.preventDefault(), this._onDialogCancel());
      }}
          tabindex="-1"
        >
          <h3>Delete profile?</h3>
          <p>
            Delete <strong>${this._target}</strong>?${" "}
            ${r ? v`This profile is active — deleting will switch to
                  <strong>${i}</strong>.` : ""}
          </p>
          <div class="end">
            ${this._error ? Kn(this._error) : null}
            <div class="confirm-actions">
              <button
                class="button secondary"
                ?disabled=${this._busy}
                @click=${this._onDialogCancel}
              >
                Cancel
              </button>
              <button class="button danger" ?disabled=${this._busy} @click=${this._onConfirmDelete}>
                ${this._busy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      `;
    }
    return t.length === 0 ? v`<div class="empty">No profiles configured.</div>` : v`
      ${this._error ? Kn(this._error) : null}
      ${s ? v`<button class="new-profile" type="button" @click=${this._onNew}>
            + New profile
          </button>` : A}
      <ul aria-label="Profiles">
        ${t.map(
      (r, l) => this._renderRow(r, l, n, i, o, s)
    )}
      </ul>
      ${s ? A : v`<p class="upgrade-hint">
            Profile management (create, clone, rename, delete) requires the
            <code>comfort_band</code> integration v0.3.0 or later.
          </p>`}
    `;
  }
  _renderRow(e, t, n, i, o, s) {
    const r = e === n, l = e === i, h = o[e] ?? "", u = `cb-profile-menu-${t}`;
    return v`
      <li
        data-profile=${e}
        tabindex="0"
        class=${r ? "active" : ""}
        aria-current=${r ? "true" : A}
        @click=${() => this._onSelect(e)}
        @keydown=${(g) => {
      if (g.key === "Escape" && this._openMenu !== null) {
        g.preventDefault(), g.stopPropagation(), this._openMenu = null, this._menuOpenedByKeyboard = !1;
        return;
      }
      g.target === g.currentTarget && (g.key === "Enter" || g.key === " ") && (g.preventDefault(), this._onSelect(e));
    }}
      >
        <span class="label">
          <span class="name">${e}</span>
          ${h ? v`<span class="description">${h}</span>` : A}
        </span>
        ${r ? v`<span class="badge">Active</span>` : A}
        ${s ? v`<button
              class="overflow"
              type="button"
              aria-label="More actions for ${e}"
              aria-haspopup="menu"
              aria-controls=${this._openMenu === e ? u : A}
              aria-expanded=${this._openMenu === e ? "true" : "false"}
              @click=${(g) => this._toggleMenu(e, g)}
            >
              ⋮
            </button>` : A}
        ${this._openMenu === e ? v`
              <div
                id=${u}
                class="menu"
                role="menu"
                @click=${(g) => g.stopPropagation()}
                @keydown=${(g) => this._onMenuKeydown(g, e)}
              >
                <button
                  role="menuitem"
                  @click=${(g) => {
      g.stopPropagation(), this._onClone(e);
    }}
                >
                  Clone
                </button>
                <button
                  role="menuitem"
                  @click=${(g) => {
      g.stopPropagation(), this._onRename(e);
    }}
                >
                  Rename
                </button>
                <button
                  role="menuitem"
                  class="danger"
                  ?disabled=${l}
                  aria-disabled=${l}
                  @click=${(g) => {
      g.stopPropagation(), l || this._onDelete(e);
    }}
                  title=${l ? "Default profile cannot be deleted" : "Delete"}
                >
                  Delete
                </button>
              </div>
            ` : A}
      </li>
    `;
  }
};
Xt.styles = [
  Ge,
  ko,
  Ce`
      /* Inside the Advanced tab's section, which does the padding. */
      :host {
        display: block;
      }
      .empty {
        color: var(--cb-text-secondary);
        font-size: 13px;
        line-height: 1.4;
      }
      .upgrade-hint {
        margin: var(--cb-gap-md) 0 0;
        font-size: 12px;
        color: var(--cb-text-secondary);
        text-align: center;
      }
      .upgrade-hint code {
        font-family: ui-monospace, SFMono-Regular, monospace;
        font-size: 11px;
      }
      .error {
        margin: var(--cb-gap-sm) 0 var(--cb-gap-md);
      }
      /* WCAG 2.5.5: 44px tall (#3), as the menu's items are. */
      .new-profile {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        width: 100%;
        min-height: 44px;
        margin-bottom: var(--cb-gap-sm);
        padding: var(--cb-gap-sm) var(--cb-gap-md);
        border-radius: var(--cb-radius-card);
        background: transparent;
        border: 1px dashed var(--divider-color, #cccccc);
        color: var(--cb-text-primary);
        font: inherit;
        font-size: 13px;
        cursor: pointer;
      }
      .new-profile:hover {
        background: var(--cb-track-bg);
      }
      .new-profile:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: var(--cb-gap-sm);
      }
      li {
        position: relative;
        display: flex;
        align-items: center;
        gap: var(--cb-gap-sm);
        padding: var(--cb-gap-sm) var(--cb-gap-md);
        border-radius: var(--cb-radius-card);
        background: var(--cb-track-bg);
        cursor: pointer;
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      li.active {
        background: var(--cb-accent, var(--primary-color, #03a9f4));
        color: #ffffff;
      }
      li:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      .label {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
      }
      .name {
        font-weight: 500;
        /* Display names verbatim — user-defined profiles may use
         * intentional casing ("HomeOffice", "off-peak"). The CSS
         * capitalize transform we used in v0.1 only worked when all
         * names were built-in lowercase. */
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .description {
        font-size: 11px;
        opacity: 0.75;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .badge {
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        opacity: 0.85;
      }
      .overflow {
        font: inherit;
        background: transparent;
        border: none;
        cursor: pointer;
        /* WCAG 2.5.5: 44×44 minimum touch target. */
        min-width: 44px;
        min-height: 44px;
        padding: 0 8px;
        border-radius: var(--cb-radius-pill);
        color: inherit;
        opacity: 0.7;
        font-size: 18px;
        line-height: 1;
      }
      .overflow:hover {
        opacity: 1;
      }
      .overflow:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
        opacity: 1;
      }
      .menu {
        position: absolute;
        top: calc(100% - 4px);
        /* inset-inline-end (not "right") flips correctly under RTL layouts. */
        inset-inline-end: var(--cb-gap-md);
        z-index: 5;
        min-width: 140px;
        padding: 4px;
        background: var(--card-background-color, var(--primary-background-color, #ffffff));
        color: var(--cb-text-primary);
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: var(--cb-radius-card);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        flex-direction: column;
      }
      .menu button {
        background: transparent;
        border: none;
        text-align: start;
        font: inherit;
        font-size: 13px;
        min-height: 44px;
        padding: 8px 12px;
        border-radius: 4px;
        cursor: pointer;
        color: var(--cb-text-primary);
      }
      .menu button:hover:not([disabled]) {
        background: var(--cb-track-bg);
      }
      .menu button:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        /* Inset so the ring doesn't clip the menu's border-radius. */
        outline-offset: -2px;
      }
      .menu button[disabled] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .menu button.danger:not([disabled]) {
        color: var(--error-color, #b71c1c);
      }
      .confirm-delete {
        padding: var(--cb-gap-md);
        background: var(--card-background-color, var(--primary-background-color, #ffffff));
        color: var(--cb-text-primary);
        border-radius: var(--cb-radius-card);
      }
      .confirm-delete h3 {
        margin: 0 0 var(--cb-gap-sm);
        font-size: 14px;
      }
      .confirm-delete p {
        margin: 0 0 var(--cb-gap-md);
        font-size: 13px;
        color: var(--cb-text-secondary);
        /* A profile's name can be long, with no space (#150). */
        overflow-wrap: anywhere;
      }
      .confirm-actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--cb-gap-sm);
      }
      /* An error shows here later, and nothing scrolls then (#160). Below:
         with the buttons' own height, room for about four lines of one. Above:
         the top of this is in view, so a browser that keeps what's in view
         still, as something's added, doesn't put the error above the edge. */
      .end {
        scroll-margin-block: var(--cb-gap-md) calc(3 * var(--cb-gap-md));
      }
      .button {
        font: inherit;
        padding: 6px 12px;
        /* WCAG 2.5.5: 44×44 minimum touch target on action buttons. */
        min-height: 44px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid transparent;
        cursor: pointer;
        font-size: 13px;
      }
      .button.secondary {
        background: transparent;
        border-color: var(--divider-color, #cccccc);
        color: var(--cb-text-primary);
      }
      .button.danger {
        background: transparent;
        color: var(--error-color, #b71c1c);
        border-color: var(--divider-color, #cccccc);
      }
    `
];
Cn([
  M({ attribute: !1 })
], Xt.prototype, "hass", 2);
Cn([
  M({ attribute: !1 })
], Xt.prototype, "announce", 2);
Cn([
  W()
], Xt.prototype, "_mode", 2);
Cn([
  W()
], Xt.prototype, "_target", 2);
Cn([
  W()
], Xt.prototype, "_openMenu", 2);
Cn([
  W()
], Xt.prototype, "_error", 2);
Cn([
  W()
], Xt.prototype, "_busy", 2);
Xt = Cn([
  Ve("comfort-band-profiles-tab")
], Xt);
const Bd = !0, Oe = "u-", Wd = "uplot", Vd = Oe + "hz", Gd = Oe + "vt", Kd = Oe + "title", qd = Oe + "wrap", Yd = Oe + "under", Zd = Oe + "over", Jd = Oe + "axis", Vn = Oe + "off", Qd = Oe + "select", Xd = Oe + "cursor-x", ef = Oe + "cursor-y", tf = Oe + "cursor-pt", nf = Oe + "legend", of = Oe + "live", sf = Oe + "inline", rf = Oe + "series", af = Oe + "marker", cl = Oe + "label", lf = Oe + "value", ro = "width", ao = "height", no = "top", hl = "bottom", Si = "left", Xs = "right", Hr = "#000", ul = Hr + "0", er = "mousemove", dl = "mousedown", tr = "mouseup", fl = "mouseenter", pl = "mouseleave", gl = "dblclick", cf = "resize", hf = "scroll", ml = "change", Qo = "dppxchange", Lr = "--", ji = typeof window < "u", pr = ji ? document : null, Ei = ji ? window : null, uf = ji ? navigator : null;
let he, jo;
function gr() {
  let e = devicePixelRatio;
  he != e && (he = e, jo && br(ml, jo, gr), jo = matchMedia(`(min-resolution: ${he - 1e-3}dppx) and (max-resolution: ${he + 1e-3}dppx)`), qn(ml, jo, gr), Ei.dispatchEvent(new CustomEvent(Qo)));
}
function pt(e, t) {
  if (t != null) {
    let n = e.classList;
    !n.contains(t) && n.add(t);
  }
}
function mr(e, t) {
  let n = e.classList;
  n.contains(t) && n.remove(t);
}
function we(e, t, n) {
  e.style[t] = n + "px";
}
function Ft(e, t, n, i) {
  let o = pr.createElement(e);
  return t != null && pt(o, t), n != null && n.insertBefore(o, i), o;
}
function Tt(e, t) {
  return Ft("div", e, t);
}
const bl = /* @__PURE__ */ new WeakMap();
function Jt(e, t, n, i, o) {
  let s = "translate(" + t + "px," + n + "px)", r = bl.get(e);
  s != r && (e.style.transform = s, bl.set(e, s), t < 0 || n < 0 || t > i || n > o ? pt(e, Vn) : mr(e, Vn));
}
const _l = /* @__PURE__ */ new WeakMap();
function vl(e, t, n) {
  let i = t + n, o = _l.get(e);
  i != o && (_l.set(e, i), e.style.background = t, e.style.borderColor = n);
}
const wl = /* @__PURE__ */ new WeakMap();
function yl(e, t, n, i) {
  let o = t + "" + n, s = wl.get(e);
  o != s && (wl.set(e, o), e.style.height = n + "px", e.style.width = t + "px", e.style.marginLeft = i ? -t / 2 + "px" : 0, e.style.marginTop = i ? -n / 2 + "px" : 0);
}
const Rr = { passive: !0 }, df = { ...Rr, capture: !0 };
function qn(e, t, n, i) {
  t.addEventListener(e, n, i ? df : Rr);
}
function br(e, t, n, i) {
  t.removeEventListener(e, n, Rr);
}
ji && gr();
function Ht(e, t, n, i) {
  let o;
  n = n || 0, i = i || t.length - 1;
  let s = i <= 2147483647;
  for (; i - n > 1; )
    o = s ? n + i >> 1 : mt((n + i) / 2), t[o] < e ? n = o : i = o;
  return e - t[n] <= t[i] - e ? n : i;
}
function Pc(e) {
  return (n, i, o) => {
    let s = -1, r = -1;
    for (let l = i; l <= o; l++)
      if (e(n[l])) {
        s = l;
        break;
      }
    for (let l = o; l >= i; l--)
      if (e(n[l])) {
        r = l;
        break;
      }
    return [s, r];
  };
}
const zc = (e) => e != null, Oc = (e) => e != null && e > 0, rs = Pc(zc), ff = Pc(Oc);
function pf(e, t, n, i = 0, o = !1) {
  let s = o ? ff : rs, r = o ? Oc : zc;
  [t, n] = s(e, t, n);
  let l = e[t], h = e[t];
  if (t > -1)
    if (i == 1)
      l = e[t], h = e[n];
    else if (i == -1)
      l = e[n], h = e[t];
    else
      for (let u = t; u <= n; u++) {
        let g = e[u];
        r(g) && (g < l ? l = g : g > h && (h = g));
      }
  return [l ?? pe, h ?? -pe];
}
function as(e, t, n, i) {
  let o = kl(e), s = kl(t);
  e == t && (o == -1 ? (e *= n, t /= n) : (e /= n, t *= n));
  let r = n == 10 ? sn : Fc, l = o == 1 ? mt : Ct, h = s == 1 ? Ct : mt, u = l(r(ze(e))), g = h(r(ze(t))), p = Ni(n, u), b = Ni(n, g);
  return n == 10 && (u < 0 && (p = ge(p, -u)), g < 0 && (b = ge(b, -g))), i || n == 2 ? (e = p * o, t = b * s) : (e = Ic(e, p), t = ls(t, b)), [e, t];
}
function Ir(e, t, n, i) {
  let o = as(e, t, n, i);
  return e == 0 && (o[0] = 0), t == 0 && (o[1] = 0), o;
}
const jr = 0.1, xl = {
  mode: 3,
  pad: jr
}, fo = {
  pad: 0,
  soft: null,
  mode: 0
}, gf = {
  min: fo,
  max: fo
};
function Xo(e, t, n, i) {
  return cs(n) ? $l(e, t, n) : (fo.pad = n, fo.soft = i ? 0 : null, fo.mode = i ? 3 : 0, $l(e, t, gf));
}
function le(e, t) {
  return e ?? t;
}
function mf(e, t, n) {
  for (t = le(t, 0), n = le(n, e.length - 1); t <= n; ) {
    if (e[t] != null)
      return !0;
    t++;
  }
  return !1;
}
function $l(e, t, n) {
  let i = n.min, o = n.max, s = le(i.pad, 0), r = le(o.pad, 0), l = le(i.hard, -pe), h = le(o.hard, pe), u = le(i.soft, pe), g = le(o.soft, -pe), p = le(i.mode, 0), b = le(o.mode, 0), w = t - e, $ = sn(w), E = nt(ze(e), ze(t)), F = sn(E), H = ze(F - $);
  (w < 1e-24 || H > 10) && (w = 0, (e == 0 || t == 0) && (w = 1e-24, p == 2 && u != pe && (s = 0), b == 2 && g != -pe && (r = 0)));
  let k = w || E || 1e3, j = sn(k), T = Ni(10, mt(j)), Q = k * (w == 0 ? e == 0 ? 0.1 : 1 : s), O = ge(Ic(e - Q, T / 10), 24), X = e >= u && (p == 1 || p == 3 && O <= u || p == 2 && O >= u) ? u : pe, Y = nt(l, O < X && e >= X ? X : Lt(X, O)), ne = k * (w == 0 ? t == 0 ? 0.1 : 1 : r), q = ge(ls(t + ne, T / 10), 24), C = t <= g && (b == 1 || b == 3 && q >= g || b == 2 && q <= g) ? g : -pe, J = Lt(h, q > C && t <= C ? C : nt(C, q));
  return Y == J && Y == 0 && (J = 100), [Y, J];
}
const bf = new Intl.NumberFormat(ji ? uf.language : "en-US"), Ur = (e) => bf.format(e), _t = Math, Go = _t.PI, ze = _t.abs, mt = _t.floor, Pe = _t.round, Ct = _t.ceil, Lt = _t.min, nt = _t.max, Ni = _t.pow, kl = _t.sign, sn = _t.log10, Fc = _t.log2, _f = (e, t = 1) => _t.sinh(e) * t, nr = (e, t = 1) => _t.asinh(e / t), pe = 1 / 0;
function Sl(e) {
  return (sn((e ^ e >> 31) - (e >> 31)) | 0) + 1;
}
function _r(e, t, n) {
  return Lt(nt(e, t), n);
}
function Hc(e) {
  return typeof e == "function";
}
function ie(e) {
  return Hc(e) ? e : () => e;
}
const vf = () => {
}, Lc = (e) => e, Rc = (e, t) => t, wf = (e) => null, Al = (e) => !0, Tl = (e, t) => e == t, yf = /\.\d*?(?=9{6,}|0{6,})/gm, Jn = (e) => {
  if (Uc(e) || Sn.has(e))
    return e;
  const t = `${e}`, n = t.match(yf);
  if (n == null)
    return e;
  let i = n[0].length - 1;
  if (t.indexOf("e-") != -1) {
    let [o, s] = t.split("e");
    return +`${Jn(o)}e${s}`;
  }
  return ge(e, i);
};
function Bn(e, t) {
  return Jn(ge(Jn(e / t)) * t);
}
function ls(e, t) {
  return Jn(Ct(Jn(e / t)) * t);
}
function Ic(e, t) {
  return Jn(mt(Jn(e / t)) * t);
}
function ge(e, t = 0) {
  if (Uc(e))
    return e;
  let n = 10 ** t, i = e * n * (1 + Number.EPSILON);
  return Pe(i) / n;
}
const Sn = /* @__PURE__ */ new Map();
function jc(e) {
  return (("" + e).split(".")[1] || "").length;
}
function wo(e, t, n, i) {
  let o = [], s = i.map(jc);
  for (let r = t; r < n; r++) {
    let l = ze(r), h = ge(Ni(e, r), l);
    for (let u = 0; u < i.length; u++) {
      let g = e == 10 ? +`${i[u]}e${r}` : i[u] * h, p = (r >= 0 ? 0 : l) + (r >= s[u] ? 0 : s[u]), b = e == 10 ? g : ge(g, p);
      o.push(b), Sn.set(b, p);
    }
  }
  return o;
}
const po = {}, Br = [], Pi = [null, null], wn = Array.isArray, Uc = Number.isInteger, xf = (e) => e === void 0;
function Cl(e) {
  return typeof e == "string";
}
function cs(e) {
  let t = !1;
  if (e != null) {
    let n = e.constructor;
    t = n == null || n == Object;
  }
  return t;
}
function $f(e) {
  return e != null && typeof e == "object";
}
const kf = Object.getPrototypeOf(Uint8Array), Bc = "__proto__";
function zi(e, t = cs) {
  let n;
  if (wn(e)) {
    let i = e.find((o) => o != null);
    if (wn(i) || t(i)) {
      n = Array(e.length);
      for (let o = 0; o < e.length; o++)
        n[o] = zi(e[o], t);
    } else
      n = e.slice();
  } else if (e instanceof kf)
    n = e.slice();
  else if (t(e)) {
    n = {};
    for (let i in e)
      i != Bc && (n[i] = zi(e[i], t));
  } else
    n = e;
  return n;
}
function De(e) {
  let t = arguments;
  for (let n = 1; n < t.length; n++) {
    let i = t[n];
    for (let o in i)
      o != Bc && (cs(e[o]) ? De(e[o], zi(i[o])) : e[o] = zi(i[o]));
  }
  return e;
}
const Sf = 0, Af = 1, Tf = 2;
function Cf(e, t, n) {
  for (let i = 0, o, s = -1; i < t.length; i++) {
    let r = t[i];
    if (r > s) {
      for (o = r - 1; o >= 0 && e[o] == null; )
        e[o--] = null;
      for (o = r + 1; o < n && e[o] == null; )
        e[s = o++] = null;
    }
  }
}
function Ef(e, t) {
  if (Nf(e)) {
    let r = e[0].slice();
    for (let l = 1; l < e.length; l++)
      r.push(...e[l].slice(1));
    return Pf(r[0]) || (r = Mf(r)), r;
  }
  let n = /* @__PURE__ */ new Set();
  for (let r = 0; r < e.length; r++) {
    let h = e[r][0], u = h.length;
    for (let g = 0; g < u; g++)
      n.add(h[g]);
  }
  let i = [Array.from(n).sort((r, l) => r - l)], o = i[0].length, s = /* @__PURE__ */ new Map();
  for (let r = 0; r < o; r++)
    s.set(i[0][r], r);
  for (let r = 0; r < e.length; r++) {
    let l = e[r], h = l[0];
    for (let u = 1; u < l.length; u++) {
      let g = l[u], p = Array(o).fill(void 0), b = t ? t[r][u] : Af, w = [];
      for (let $ = 0; $ < g.length; $++) {
        let E = g[$], F = s.get(h[$]);
        E === null ? b != Sf && (p[F] = E, b == Tf && w.push(F)) : p[F] = E;
      }
      Cf(p, w, o), i.push(p);
    }
  }
  return i;
}
const Df = typeof queueMicrotask > "u" ? (e) => Promise.resolve().then(e) : queueMicrotask;
function Mf(e) {
  let t = e[0], n = t.length, i = Array(n);
  for (let s = 0; s < i.length; s++)
    i[s] = s;
  i.sort((s, r) => t[s] - t[r]);
  let o = [];
  for (let s = 0; s < e.length; s++) {
    let r = e[s], l = Array(n);
    for (let h = 0; h < n; h++)
      l[h] = r[i[h]];
    o.push(l);
  }
  return o;
}
function Nf(e) {
  let t = e[0][0], n = t.length;
  for (let i = 1; i < e.length; i++) {
    let o = e[i][0];
    if (o.length != n)
      return !1;
    if (o != t) {
      for (let s = 0; s < n; s++)
        if (o[s] != t[s])
          return !1;
    }
  }
  return !0;
}
function Pf(e, t = 100) {
  const n = e.length;
  if (n <= 1)
    return !0;
  let i = 0, o = n - 1;
  for (; i <= o && e[i] == null; )
    i++;
  for (; o >= i && e[o] == null; )
    o--;
  if (o <= i)
    return !0;
  const s = nt(1, mt((o - i + 1) / t));
  for (let r = e[i], l = i + s; l <= o; l += s) {
    const h = e[l];
    if (h != null) {
      if (h <= r)
        return !1;
      r = h;
    }
  }
  return !0;
}
const Wc = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
], Vc = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];
function Gc(e) {
  return e.slice(0, 3);
}
const zf = Vc.map(Gc), Of = Wc.map(Gc), Ff = {
  MMMM: Wc,
  MMM: Of,
  WWWW: Vc,
  WWW: zf
};
function io(e) {
  return (e < 10 ? "0" : "") + e;
}
function Hf(e) {
  return (e < 10 ? "00" : e < 100 ? "0" : "") + e;
}
const Lf = {
  // 2019
  YYYY: (e) => e.getFullYear(),
  // 19
  YY: (e) => (e.getFullYear() + "").slice(2),
  // July
  MMMM: (e, t) => t.MMMM[e.getMonth()],
  // Jul
  MMM: (e, t) => t.MMM[e.getMonth()],
  // 07
  MM: (e) => io(e.getMonth() + 1),
  // 7
  M: (e) => e.getMonth() + 1,
  // 09
  DD: (e) => io(e.getDate()),
  // 9
  D: (e) => e.getDate(),
  // Monday
  WWWW: (e, t) => t.WWWW[e.getDay()],
  // Mon
  WWW: (e, t) => t.WWW[e.getDay()],
  // 03
  HH: (e) => io(e.getHours()),
  // 3
  H: (e) => e.getHours(),
  // 9 (12hr, unpadded)
  h: (e) => {
    let t = e.getHours();
    return t == 0 ? 12 : t > 12 ? t - 12 : t;
  },
  // AM
  AA: (e) => e.getHours() >= 12 ? "PM" : "AM",
  // am
  aa: (e) => e.getHours() >= 12 ? "pm" : "am",
  // a
  a: (e) => e.getHours() >= 12 ? "p" : "a",
  // 09
  mm: (e) => io(e.getMinutes()),
  // 9
  m: (e) => e.getMinutes(),
  // 09
  ss: (e) => io(e.getSeconds()),
  // 9
  s: (e) => e.getSeconds(),
  // 374
  fff: (e) => Hf(e.getMilliseconds())
};
function Wr(e, t) {
  t = t || Ff;
  let n = [], i = /\{([a-z]+)\}|[^{]+/gi, o;
  for (; o = i.exec(e); )
    n.push(o[0][0] == "{" ? Lf[o[1]] : o[0]);
  return (s) => {
    let r = "";
    for (let l = 0; l < n.length; l++)
      r += typeof n[l] == "string" ? n[l] : n[l](s, t);
    return r;
  };
}
const Rf = new Intl.DateTimeFormat().resolvedOptions().timeZone;
function If(e, t) {
  let n;
  return t == "UTC" || t == "Etc/UTC" ? n = new Date(+e + e.getTimezoneOffset() * 6e4) : t == Rf ? n = e : (n = new Date(e.toLocaleString("en-US", { timeZone: t })), n.setMilliseconds(e.getMilliseconds())), n;
}
const Kc = (e) => e % 1 == 0, es = [1, 2, 2.5, 5], jf = wo(10, -32, 0, es), qc = wo(10, 0, 32, es), Uf = qc.filter(Kc), Wn = jf.concat(qc), Vr = `
`, Yc = "{YYYY}", El = Vr + Yc, Zc = "{M}/{D}", lo = Vr + Zc, Uo = lo + "/{YY}", Jc = "{aa}", Bf = "{h}:{mm}", Ti = Bf + Jc, Dl = Vr + Ti, Ml = ":{ss}", ue = null;
function Qc(e) {
  let t = e * 1e3, n = t * 60, i = n * 60, o = i * 24, s = o * 30, r = o * 365, h = (e == 1 ? wo(10, 0, 3, es).filter(Kc) : wo(10, -3, 0, es)).concat([
    // minute divisors (# of secs)
    t,
    t * 5,
    t * 10,
    t * 15,
    t * 30,
    // hour divisors (# of mins)
    n,
    n * 5,
    n * 10,
    n * 15,
    n * 30,
    // day divisors (# of hrs)
    i,
    i * 2,
    i * 3,
    i * 4,
    i * 6,
    i * 8,
    i * 12,
    // month divisors TODO: need more?
    o,
    o * 2,
    o * 3,
    o * 4,
    o * 5,
    o * 6,
    o * 7,
    o * 8,
    o * 9,
    o * 10,
    o * 15,
    // year divisors (# months, approx)
    s,
    s * 2,
    s * 3,
    s * 4,
    s * 6,
    // century divisors
    r,
    r * 2,
    r * 5,
    r * 10,
    r * 25,
    r * 50,
    r * 100
  ]);
  const u = [
    //   tick incr    default          year                    month   day                   hour    min       sec   mode
    [r, Yc, ue, ue, ue, ue, ue, ue, 1],
    [o * 28, "{MMM}", El, ue, ue, ue, ue, ue, 1],
    [o, Zc, El, ue, ue, ue, ue, ue, 1],
    [i, "{h}" + Jc, Uo, ue, lo, ue, ue, ue, 1],
    [n, Ti, Uo, ue, lo, ue, ue, ue, 1],
    [t, Ml, Uo + " " + Ti, ue, lo + " " + Ti, ue, Dl, ue, 1],
    [e, Ml + ".{fff}", Uo + " " + Ti, ue, lo + " " + Ti, ue, Dl, ue, 1]
  ];
  function g(p) {
    return (b, w, $, E, F, H) => {
      let k = [], j = F >= r, T = F >= s && F < r, Q = p($), O = ge(Q * e, 3), X = ir(Q.getFullYear(), j ? 0 : Q.getMonth(), T || j ? 1 : Q.getDate()), Y = ge(X * e, 3);
      if (T || j) {
        let ne = T ? F / s : 0, q = j ? F / r : 0, C = O == Y ? O : ge(ir(X.getFullYear() + q, X.getMonth() + ne, 1) * e, 3), J = new Date(Pe(C / e)), L = J.getFullYear(), G = J.getMonth();
        for (let B = 0; C <= E; B++) {
          let oe = ir(L + q * B, G + ne * B, 1), U = oe - p(ge(oe * e, 3));
          C = ge((+oe + U) * e, 3), C <= E && k.push(C);
        }
      } else {
        let ne = F >= o ? o : F, q = mt($) - mt(O), C = Y + q + ls(O - Y, ne);
        k.push(C);
        let J = p(C), L = J.getHours() + J.getMinutes() / n + J.getSeconds() / i, G = F / i, B = b.axes[w]._space, oe = H / B;
        for (; C = ge(C + F, e == 1 ? 0 : 3), !(C > E); )
          if (G > 1) {
            let U = mt(ge(L + G, 6)) % 24, se = p(C).getHours() - U;
            se > 1 && (se = -1), C -= se * i, L = (L + G) % 24;
            let de = k[k.length - 1];
            ge((C - de) / F, 3) * oe >= 0.7 && k.push(C);
          } else
            k.push(C);
      }
      return k;
    };
  }
  return [
    h,
    u,
    g
  ];
}
const [Wf, Vf, Gf] = Qc(1), [Kf, qf, Yf] = Qc(1e-3);
wo(2, -53, 53, [1]);
function Nl(e, t) {
  return e.map((n) => n.map(
    (i, o) => o == 0 || o == 8 || i == null ? i : t(o == 1 || n[8] == 0 ? i : n[1] + i)
  ));
}
function Pl(e, t) {
  return (n, i, o, s, r) => {
    let l = t.find(($) => r >= $[0]) || t[t.length - 1], h, u, g, p, b, w;
    return i.map(($) => {
      let E = e($), F = E.getFullYear(), H = E.getMonth(), k = E.getDate(), j = E.getHours(), T = E.getMinutes(), Q = E.getSeconds(), O = F != h && l[2] || H != u && l[3] || k != g && l[4] || j != p && l[5] || T != b && l[6] || Q != w && l[7] || l[1];
      return h = F, u = H, g = k, p = j, b = T, w = Q, O(E);
    });
  };
}
function Zf(e, t) {
  let n = Wr(t);
  return (i, o, s, r, l) => o.map((h) => n(e(h)));
}
function ir(e, t, n) {
  return new Date(e, t, n);
}
function zl(e, t) {
  return t(e);
}
const Jf = "{YYYY}-{MM}-{DD} {h}:{mm}{aa}";
function Ol(e, t) {
  return (n, i, o, s) => s == null ? Lr : t(e(i));
}
function Qf(e, t) {
  let n = e.series[t];
  return n.width ? n.stroke(e, t) : n.points.width ? n.points.stroke(e, t) : null;
}
function Xf(e, t) {
  return e.series[t].fill(e, t);
}
const ep = {
  show: !0,
  live: !0,
  isolate: !1,
  mount: vf,
  markers: {
    show: !0,
    width: 2,
    stroke: Qf,
    fill: Xf,
    dash: "solid"
  },
  idx: null,
  idxs: null,
  values: []
};
function tp(e, t) {
  let n = e.cursor.points, i = Tt(), o = n.size(e, t);
  we(i, ro, o), we(i, ao, o);
  let s = o / -2;
  we(i, "marginLeft", s), we(i, "marginTop", s);
  let r = n.width(e, t, o);
  return r && we(i, "borderWidth", r), i;
}
function np(e, t) {
  let n = e.series[t].points;
  return n._fill || n._stroke;
}
function ip(e, t) {
  let n = e.series[t].points;
  return n._stroke || n._fill;
}
function op(e, t) {
  return e.series[t].points.size;
}
const or = [0, 0];
function sp(e, t, n) {
  return or[0] = t, or[1] = n, or;
}
function Bo(e, t, n, i = !0) {
  return (o) => {
    o.button == 0 && (!i || o.target == t) && n(o);
  };
}
function sr(e, t, n, i = !0) {
  return (o) => {
    (!i || o.target == t) && n(o);
  };
}
const rp = {
  show: !0,
  x: !0,
  y: !0,
  lock: !1,
  move: sp,
  points: {
    one: !1,
    show: tp,
    size: op,
    width: 0,
    stroke: ip,
    fill: np
  },
  bind: {
    mousedown: Bo,
    mouseup: Bo,
    click: Bo,
    // legend clicks, not .u-over clicks
    dblclick: Bo,
    mousemove: sr,
    mouseleave: sr,
    mouseenter: sr
  },
  drag: {
    setScale: !0,
    x: !0,
    y: !1,
    dist: 0,
    uni: null,
    click: (e, t) => {
      t.stopPropagation(), t.stopImmediatePropagation();
    },
    _x: !1,
    _y: !1
  },
  focus: {
    dist: (e, t, n, i, o) => i - o,
    prox: -1,
    bias: 0
  },
  hover: {
    skip: [void 0],
    prox: null,
    bias: 0
  },
  left: -10,
  top: -10,
  idx: null,
  dataIdx: null,
  idxs: null,
  event: null
}, Xc = {
  show: !0,
  stroke: "rgba(0,0,0,0.07)",
  width: 2
  //	dash: [],
}, Gr = De({}, Xc, {
  filter: Rc
}), eh = De({}, Gr, {
  size: 10
}), th = De({}, Xc, {
  show: !1
}), Kr = '12px system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"', nh = "bold " + Kr, ih = 1.5, Fl = {
  show: !0,
  scale: "x",
  stroke: Hr,
  space: 50,
  gap: 5,
  alignTo: 1,
  size: 50,
  labelGap: 0,
  labelSize: 30,
  labelFont: nh,
  side: 2,
  //	class: "x-vals",
  //	incrs: timeIncrs,
  //	values: timeVals,
  //	filter: retArg1,
  grid: Gr,
  ticks: eh,
  border: th,
  font: Kr,
  lineGap: ih,
  rotate: 0
}, ap = "Value", lp = "Time", Hl = {
  show: !0,
  scale: "x",
  auto: !1,
  sorted: 1,
  //	label: "Time",
  //	value: v => stamp(new Date(v * 1e3)),
  // internal caches
  min: pe,
  max: -pe,
  idxs: []
};
function cp(e, t, n, i, o) {
  return t.map((s) => s == null ? "" : Ur(s));
}
function hp(e, t, n, i, o, s, r) {
  let l = [], h = Sn.get(o) || 0;
  n = r ? n : ge(ls(n, o), h);
  for (let u = n; u <= i; u = ge(u + o, h))
    l.push(Object.is(u, -0) ? 0 : u);
  return l;
}
function vr(e, t, n, i, o, s, r) {
  const l = [], h = e.scales[e.axes[t].scale].log, u = h == 10 ? sn : Fc, g = mt(u(n));
  o = Ni(h, g), h == 10 && (o = Wn[Ht(o, Wn)]);
  let p = n, b = o * h;
  h == 10 && (b = Wn[Ht(b, Wn)]);
  do
    l.push(p), p = p + o, h == 10 && !Sn.has(p) && (p = ge(p, Sn.get(o))), p >= b && (o = p, b = o * h, h == 10 && (b = Wn[Ht(b, Wn)]));
  while (p <= i);
  return l;
}
function up(e, t, n, i, o, s, r) {
  let h = e.scales[e.axes[t].scale].asinh, u = i > h ? vr(e, t, nt(h, n), i, o) : [h], g = i >= 0 && n <= 0 ? [0] : [];
  return (n < -h ? vr(e, t, nt(h, -i), -n, o) : [h]).reverse().map((b) => -b).concat(g, u);
}
const oh = /./, dp = /[12357]/, fp = /[125]/, Ll = /1/, wr = (e, t, n, i) => e.map((o, s) => t == 4 && o == 0 || s % i == 0 && n.test(o.toExponential()[o < 0 ? 1 : 0]) ? o : null);
function pp(e, t, n, i, o) {
  let s = e.axes[n], r = s.scale, l = e.scales[r], h = e.valToPos, u = s._space, g = h(10, r), p = h(9, r) - g >= u ? oh : h(7, r) - g >= u ? dp : h(5, r) - g >= u ? fp : Ll;
  if (p == Ll) {
    let b = ze(h(1, r) - g);
    if (b < u)
      return wr(t.slice().reverse(), l.distr, p, Ct(u / b)).reverse();
  }
  return wr(t, l.distr, p, 1);
}
function gp(e, t, n, i, o) {
  let s = e.axes[n], r = s.scale, l = s._space, h = e.valToPos, u = ze(h(1, r) - h(2, r));
  return u < l ? wr(t.slice().reverse(), 3, oh, Ct(l / u)).reverse() : t;
}
function mp(e, t, n, i) {
  return i == null ? Lr : t == null ? "" : Ur(t);
}
const Rl = {
  show: !0,
  scale: "y",
  stroke: Hr,
  space: 30,
  gap: 5,
  alignTo: 1,
  size: 50,
  labelGap: 0,
  labelSize: 30,
  labelFont: nh,
  side: 3,
  //	class: "y-vals",
  //	incrs: numIncrs,
  //	values: (vals, space) => vals,
  //	filter: retArg1,
  grid: Gr,
  ticks: eh,
  border: th,
  font: Kr,
  lineGap: ih,
  rotate: 0
};
function bp(e, t) {
  let n = 3 + (e || 1) * 2;
  return ge(n * t, 3);
}
function _p(e, t) {
  let { scale: n, idxs: i } = e.series[0], o = e._data[0], s = e.valToPos(o[i[0]], n, !0), r = e.valToPos(o[i[1]], n, !0), l = ze(r - s), h = e.series[t], u = l / (h.points.space * he);
  return i[1] - i[0] <= u;
}
const Il = {
  scale: null,
  auto: !0,
  sorted: 0,
  // internal caches
  min: pe,
  max: -pe
}, sh = (e, t, n, i, o) => o, jl = {
  show: !0,
  auto: !0,
  sorted: 0,
  gaps: sh,
  alpha: 1,
  facets: [
    De({}, Il, { scale: "x" }),
    De({}, Il, { scale: "y" })
  ]
}, Ul = {
  scale: "y",
  auto: !0,
  sorted: 0,
  show: !0,
  spanGaps: !1,
  gaps: sh,
  alpha: 1,
  points: {
    show: _p,
    filter: null
    //  paths:
    //	stroke: "#000",
    //	fill: "#fff",
    //	width: 1,
    //	size: 10,
  },
  //	label: "Value",
  //	value: v => v,
  values: null,
  // internal caches
  min: pe,
  max: -pe,
  idxs: [],
  path: null,
  clip: null
};
function vp(e, t, n, i, o) {
  return n / 10;
}
const rh = {
  time: Bd,
  auto: !0,
  distr: 1,
  log: 10,
  asinh: 1,
  min: null,
  max: null,
  dir: 1,
  ori: 0
}, wp = De({}, rh, {
  time: !1,
  ori: 1
}), Bl = {};
function ah(e, t) {
  let n = Bl[e];
  return n || (n = {
    key: e,
    plots: [],
    sub(i) {
      n.plots.push(i);
    },
    unsub(i) {
      n.plots = n.plots.filter((o) => o != i);
    },
    pub(i, o, s, r, l, h, u) {
      for (let g = 0; g < n.plots.length; g++)
        n.plots[g] != o && n.plots[g].pub(i, o, s, r, l, h, u);
    }
  }, e != null && (Bl[e] = n)), n;
}
const Oi = 1, yr = 2;
function ei(e, t, n) {
  const i = e.mode, o = e.series[t], s = i == 2 ? e._data[t] : e._data, r = e.scales, l = e.bbox;
  let h = s[0], u = i == 2 ? s[1] : s[t], g = i == 2 ? r[o.facets[0].scale] : r[e.series[0].scale], p = i == 2 ? r[o.facets[1].scale] : r[o.scale], b = l.left, w = l.top, $ = l.width, E = l.height, F = e.valToPosH, H = e.valToPosV;
  return g.ori == 0 ? n(
    o,
    h,
    u,
    g,
    p,
    F,
    H,
    b,
    w,
    $,
    E,
    us,
    Ui,
    fs,
    ch,
    uh
  ) : n(
    o,
    h,
    u,
    g,
    p,
    H,
    F,
    w,
    b,
    E,
    $,
    ds,
    Bi,
    Zr,
    hh,
    dh
  );
}
function qr(e, t) {
  let n = 0, i = 0, o = le(e.bands, Br);
  for (let s = 0; s < o.length; s++) {
    let r = o[s];
    r.series[0] == t ? n = r.dir : r.series[1] == t && (r.dir == 1 ? i |= 1 : i |= 2);
  }
  return [
    n,
    i == 1 ? -1 : (
      // neg only
      i == 2 ? 1 : (
        // pos only
        i == 3 ? 2 : (
          // both
          0
        )
      )
    )
  ];
}
function yp(e, t, n, i, o) {
  let s = e.mode, r = e.series[t], l = s == 2 ? r.facets[1].scale : r.scale, h = e.scales[l];
  return o == -1 ? h.min : o == 1 ? h.max : h.distr == 3 ? h.dir == 1 ? h.min : h.max : 0;
}
function rn(e, t, n, i, o, s) {
  return ei(e, t, (r, l, h, u, g, p, b, w, $, E, F) => {
    let H = r.pxRound;
    const k = u.dir * (u.ori == 0 ? 1 : -1), j = u.ori == 0 ? Ui : Bi;
    let T, Q;
    k == 1 ? (T = n, Q = i) : (T = i, Q = n);
    let O = H(p(l[T], u, E, w)), X = H(b(h[T], g, F, $)), Y = H(p(l[Q], u, E, w)), ne = H(b(s == 1 ? g.max : g.min, g, F, $)), q = new Path2D(o);
    return j(q, Y, ne), j(q, O, ne), j(q, O, X), q;
  });
}
function hs(e, t, n, i, o, s) {
  let r = null;
  if (e.length > 0) {
    r = new Path2D();
    const l = t == 0 ? fs : Zr;
    let h = n;
    for (let p = 0; p < e.length; p++) {
      let b = e[p];
      if (b[1] > b[0]) {
        let w = b[0] - h;
        w > 0 && l(r, h, i, w, i + s), h = b[1];
      }
    }
    let u = n + o - h, g = 10;
    u > 0 && l(r, h, i - g / 2, u, i + s + g);
  }
  return r;
}
function xp(e, t, n) {
  let i = e[e.length - 1];
  i && i[0] == t ? i[1] = n : e.push([t, n]);
}
function Yr(e, t, n, i, o, s, r) {
  let l = [], h = e.length;
  for (let u = o == 1 ? n : i; u >= n && u <= i; u += o)
    if (t[u] === null) {
      let p = u, b = u;
      if (o == 1)
        for (; ++u <= i && t[u] === null; )
          b = u;
      else
        for (; --u >= n && t[u] === null; )
          b = u;
      let w = s(e[p]), $ = b == p ? w : s(e[b]), E = p - o;
      w = r <= 0 && E >= 0 && E < h ? s(e[E]) : w;
      let H = b + o;
      $ = r >= 0 && H >= 0 && H < h ? s(e[H]) : $, $ >= w && l.push([w, $]);
    }
  return l;
}
function Wl(e) {
  return e == 0 ? Lc : e == 1 ? Pe : (t) => Bn(t, e);
}
function lh(e) {
  let t = e == 0 ? us : ds, n = e == 0 ? (o, s, r, l, h, u) => {
    o.arcTo(s, r, l, h, u);
  } : (o, s, r, l, h, u) => {
    o.arcTo(r, s, h, l, u);
  }, i = e == 0 ? (o, s, r, l, h) => {
    o.rect(s, r, l, h);
  } : (o, s, r, l, h) => {
    o.rect(r, s, h, l);
  };
  return (o, s, r, l, h, u = 0, g = 0) => {
    u == 0 && g == 0 ? i(o, s, r, l, h) : (u = Lt(u, l / 2, h / 2), g = Lt(g, l / 2, h / 2), t(o, s + u, r), n(o, s + l, r, s + l, r + h, u), n(o, s + l, r + h, s, r + h, g), n(o, s, r + h, s, r, g), n(o, s, r, s + l, r, u), o.closePath());
  };
}
const us = (e, t, n) => {
  e.moveTo(t, n);
}, ds = (e, t, n) => {
  e.moveTo(n, t);
}, Ui = (e, t, n) => {
  e.lineTo(t, n);
}, Bi = (e, t, n) => {
  e.lineTo(n, t);
}, fs = lh(0), Zr = lh(1), ch = (e, t, n, i, o, s) => {
  e.arc(t, n, i, o, s);
}, hh = (e, t, n, i, o, s) => {
  e.arc(n, t, i, o, s);
}, uh = (e, t, n, i, o, s, r) => {
  e.bezierCurveTo(t, n, i, o, s, r);
}, dh = (e, t, n, i, o, s, r) => {
  e.bezierCurveTo(n, t, o, i, r, s);
};
function fh(e) {
  return (t, n, i, o, s) => ei(t, n, (r, l, h, u, g, p, b, w, $, E, F) => {
    let { pxRound: H, points: k } = r, j, T;
    u.ori == 0 ? (j = us, T = ch) : (j = ds, T = hh);
    const Q = ge(k.width * he, 3);
    let O = (k.size - k.width) / 2 * he, X = ge(O * 2, 3), Y = new Path2D(), ne = new Path2D(), { left: q, top: C, width: J, height: L } = t.bbox;
    fs(
      ne,
      q - X,
      C - X,
      J + X * 2,
      L + X * 2
    );
    const G = (B) => {
      if (h[B] != null) {
        let oe = H(p(l[B], u, E, w)), U = H(b(h[B], g, F, $));
        j(Y, oe + O, U), T(Y, oe, U, O, 0, Go * 2);
      }
    };
    if (s)
      s.forEach(G);
    else
      for (let B = i; B <= o; B++)
        G(B);
    return {
      stroke: Q > 0 ? Y : null,
      fill: Y,
      clip: ne,
      flags: Oi | yr
    };
  });
}
function ph(e) {
  return (t, n, i, o, s, r) => {
    i != o && (s != i && r != i && e(t, n, i), s != o && r != o && e(t, n, o), e(t, n, r));
  };
}
const $p = ph(Ui), kp = ph(Bi);
function gh(e) {
  const t = le(e == null ? void 0 : e.alignGaps, 0);
  return (n, i, o, s) => ei(n, i, (r, l, h, u, g, p, b, w, $, E, F) => {
    [o, s] = rs(h, o, s);
    let H = r.pxRound, k = (L) => H(p(L, u, E, w)), j = (L) => H(b(L, g, F, $)), T, Q;
    u.ori == 0 ? (T = Ui, Q = $p) : (T = Bi, Q = kp);
    const O = u.dir * (u.ori == 0 ? 1 : -1), X = { stroke: new Path2D(), fill: null, clip: null, band: null, gaps: null, flags: Oi }, Y = X.stroke;
    let ne = !1;
    if (s - o >= E * 4) {
      let L = (R) => n.posToVal(R, u.key, !0), G = null, B = null, oe, U, ot, ye = k(l[O == 1 ? o : s]), se = k(l[o]), de = k(l[s]), ee = L(O == 1 ? se + 1 : de - 1);
      for (let R = O == 1 ? o : s; R >= o && R <= s; R += O) {
        let Me = l[R], xe = (O == 1 ? Me < ee : Me > ee) ? ye : k(Me), re = h[R];
        xe == ye ? re != null ? (U = re, G == null ? (T(Y, xe, j(U)), oe = G = B = U) : U < G ? G = U : U > B && (B = U)) : re === null && (ne = !0) : (G != null && Q(Y, ye, j(G), j(B), j(oe), j(U)), re != null ? (U = re, T(Y, xe, j(U)), G = B = oe = U) : (G = B = null, re === null && (ne = !0)), ye = xe, ee = L(ye + O));
      }
      G != null && G != B && ot != ye && Q(Y, ye, j(G), j(B), j(oe), j(U));
    } else
      for (let L = O == 1 ? o : s; L >= o && L <= s; L += O) {
        let G = h[L];
        G === null ? ne = !0 : G != null && T(Y, k(l[L]), j(G));
      }
    let [C, J] = qr(n, i);
    if (r.fill != null || C != 0) {
      let L = X.fill = new Path2D(Y), G = r.fillTo(n, i, r.min, r.max, C), B = j(G), oe = k(l[o]), U = k(l[s]);
      O == -1 && ([U, oe] = [oe, U]), T(L, U, B), T(L, oe, B);
    }
    if (!r.spanGaps) {
      let L = [];
      ne && L.push(...Yr(l, h, o, s, O, k, t)), X.gaps = L = r.gaps(n, i, o, s, L), X.clip = hs(L, u.ori, w, $, E, F);
    }
    return J != 0 && (X.band = J == 2 ? [
      rn(n, i, o, s, Y, -1),
      rn(n, i, o, s, Y, 1)
    ] : rn(n, i, o, s, Y, J)), X;
  });
}
function Sp(e) {
  const t = le(e.align, 1), n = le(e.ascDesc, !1), i = le(e.alignGaps, 0), o = le(e.extend, !1);
  return (s, r, l, h) => ei(s, r, (u, g, p, b, w, $, E, F, H, k, j) => {
    [l, h] = rs(p, l, h);
    let T = u.pxRound, { left: Q, width: O } = s.bbox, X = (se) => T($(se, b, k, F)), Y = (se) => T(E(se, w, j, H)), ne = b.ori == 0 ? Ui : Bi;
    const q = { stroke: new Path2D(), fill: null, clip: null, band: null, gaps: null, flags: Oi }, C = q.stroke, J = b.dir * (b.ori == 0 ? 1 : -1);
    let L = Y(p[J == 1 ? l : h]), G = X(g[J == 1 ? l : h]), B = G, oe = G;
    o && t == -1 && (oe = Q, ne(C, oe, L)), ne(C, G, L);
    for (let se = J == 1 ? l : h; se >= l && se <= h; se += J) {
      let de = p[se];
      if (de == null)
        continue;
      let ee = X(g[se]), R = Y(de);
      t == 1 ? ne(C, ee, L) : ne(C, B, R), ne(C, ee, R), L = R, B = ee;
    }
    let U = B;
    o && t == 1 && (U = Q + O, ne(C, U, L));
    let [ot, ye] = qr(s, r);
    if (u.fill != null || ot != 0) {
      let se = q.fill = new Path2D(C), de = u.fillTo(s, r, u.min, u.max, ot), ee = Y(de);
      ne(se, U, ee), ne(se, oe, ee);
    }
    if (!u.spanGaps) {
      let se = [];
      se.push(...Yr(g, p, l, h, J, X, i));
      let de = u.width * he / 2, ee = n || t == 1 ? de : -de, R = n || t == -1 ? -de : de;
      se.forEach((Me) => {
        Me[0] += ee, Me[1] += R;
      }), q.gaps = se = u.gaps(s, r, l, h, se), q.clip = hs(se, b.ori, F, H, k, j);
    }
    return ye != 0 && (q.band = ye == 2 ? [
      rn(s, r, l, h, C, -1),
      rn(s, r, l, h, C, 1)
    ] : rn(s, r, l, h, C, ye)), q;
  });
}
function Vl(e, t, n, i, o, s, r = pe) {
  if (e.length > 1) {
    let l = null;
    for (let h = 0, u = 1 / 0; h < e.length; h++)
      if (t[h] !== void 0) {
        if (l != null) {
          let g = ze(e[h] - e[l]);
          g < u && (u = g, r = ze(n(e[h], i, o, s) - n(e[l], i, o, s)));
        }
        l = h;
      }
  }
  return r;
}
function Ap(e) {
  e = e || po;
  const t = le(e.size, [0.6, pe, 1]), n = e.align || 0, i = e.gap || 0;
  let o = e.radius;
  o = // [valueRadius, baselineRadius]
  o == null ? [0, 0] : typeof o == "number" ? [o, 0] : o;
  const s = ie(o), r = 1 - t[0], l = le(t[1], pe), h = le(t[2], 1), u = le(e.disp, po), g = le(e.each, (w) => {
  }), { fill: p, stroke: b } = u;
  return (w, $, E, F) => ei(w, $, (H, k, j, T, Q, O, X, Y, ne, q, C) => {
    let J = H.pxRound, L = n, G = i * he, B = l * he, oe = h * he, U, ot;
    T.ori == 0 ? [U, ot] = s(w, $) : [ot, U] = s(w, $);
    const ye = T.dir * (T.ori == 0 ? 1 : -1);
    let se = T.ori == 0 ? fs : Zr, de = T.ori == 0 ? g : (P, me, Ne, ri, Mn, Vt, Nn) => {
      g(P, me, Ne, Mn, ri, Nn, Vt);
    }, ee = le(w.bands, Br).find((P) => P.series[0] == $), R = ee != null ? ee.dir : 0, Me = H.fillTo(w, $, H.min, H.max, R), Je = J(X(Me, Q, C, ne)), xe, re, Mt, ct = q, ke = J(H.width * he), Wt = !1, en = null, wt = null, fn = null, ii = null;
    p != null && (ke == 0 || b != null) && (Wt = !0, en = p.values(w, $, E, F), wt = /* @__PURE__ */ new Map(), new Set(en).forEach((P) => {
      P != null && wt.set(P, new Path2D());
    }), ke > 0 && (fn = b.values(w, $, E, F), ii = /* @__PURE__ */ new Map(), new Set(fn).forEach((P) => {
      P != null && ii.set(P, new Path2D());
    })));
    let { x0: oi, size: Wi } = u;
    if (oi != null && Wi != null) {
      L = 1, k = oi.values(w, $, E, F), oi.unit == 2 && (k = k.map((Ne) => w.posToVal(Y + Ne * q, T.key, !0)));
      let P = Wi.values(w, $, E, F);
      Wi.unit == 2 ? re = P[0] * q : re = O(P[0], T, q, Y) - O(0, T, q, Y), ct = Vl(k, j, O, T, q, Y, ct), Mt = ct - re + G;
    } else
      ct = Vl(k, j, O, T, q, Y, ct), Mt = ct * r + G, re = ct - Mt;
    Mt < 1 && (Mt = 0), ke >= re / 2 && (ke = 0), Mt < 5 && (J = Lc);
    let Ao = Mt > 0, En = ct - Mt - (Ao ? ke : 0);
    re = J(_r(En, oe, B)), xe = (L == 0 ? re / 2 : L == ye ? 0 : re) - L * ye * ((L == 0 ? G / 2 : 0) + (Ao ? ke / 2 : 0));
    const Qe = { stroke: null, fill: null, clip: null, band: null, gaps: null, flags: 0 }, si = Wt ? null : new Path2D();
    let tn = null;
    if (ee != null)
      tn = w.data[ee.series[1]];
    else {
      let { y0: P, y1: me } = u;
      P != null && me != null && (j = me.values(w, $, E, F), tn = P.values(w, $, E, F));
    }
    let Dn = U * re, Z = ot * re;
    for (let P = ye == 1 ? E : F; P >= E && P <= F; P += ye) {
      let me = j[P];
      if (me == null)
        continue;
      if (tn != null) {
        let st = tn[P] ?? 0;
        if (me - st == 0)
          continue;
        Je = X(st, Q, C, ne);
      }
      let Ne = T.distr != 2 || u != null ? k[P] : P, ri = O(Ne, T, q, Y), Mn = X(le(me, Me), Q, C, ne), Vt = J(ri - xe), Nn = J(nt(Mn, Je)), ht = J(Lt(Mn, Je)), yt = Nn - ht;
      if (me != null) {
        let st = me < 0 ? Z : Dn, Nt = me < 0 ? Dn : Z;
        Wt ? (ke > 0 && fn[P] != null && se(ii.get(fn[P]), Vt, ht + mt(ke / 2), re, nt(0, yt - ke), st, Nt), en[P] != null && se(wt.get(en[P]), Vt, ht + mt(ke / 2), re, nt(0, yt - ke), st, Nt)) : se(si, Vt, ht + mt(ke / 2), re, nt(0, yt - ke), st, Nt), de(
          w,
          $,
          P,
          Vt - ke / 2,
          ht,
          re + ke,
          yt
        );
      }
    }
    return ke > 0 ? Qe.stroke = Wt ? ii : si : Wt || (Qe._fill = H.width == 0 ? H._fill : H._stroke ?? H._fill, Qe.width = 0), Qe.fill = Wt ? wt : si, Qe;
  });
}
function Tp(e, t) {
  const n = le(t == null ? void 0 : t.alignGaps, 0);
  return (i, o, s, r) => ei(i, o, (l, h, u, g, p, b, w, $, E, F, H) => {
    [s, r] = rs(u, s, r);
    let k = l.pxRound, j = (U) => k(b(U, g, F, $)), T = (U) => k(w(U, p, H, E)), Q, O, X;
    g.ori == 0 ? (Q = us, X = Ui, O = uh) : (Q = ds, X = Bi, O = dh);
    const Y = g.dir * (g.ori == 0 ? 1 : -1);
    let ne = j(h[Y == 1 ? s : r]), q = ne, C = [], J = [];
    for (let U = Y == 1 ? s : r; U >= s && U <= r; U += Y)
      if (u[U] != null) {
        let ye = h[U], se = j(ye);
        C.push(q = se), J.push(T(u[U]));
      }
    const L = { stroke: e(C, J, Q, X, O, k), fill: null, clip: null, band: null, gaps: null, flags: Oi }, G = L.stroke;
    let [B, oe] = qr(i, o);
    if (l.fill != null || B != 0) {
      let U = L.fill = new Path2D(G), ot = l.fillTo(i, o, l.min, l.max, B), ye = T(ot);
      X(U, q, ye), X(U, ne, ye);
    }
    if (!l.spanGaps) {
      let U = [];
      U.push(...Yr(h, u, s, r, Y, j, n)), L.gaps = U = l.gaps(i, o, s, r, U), L.clip = hs(U, g.ori, $, E, F, H);
    }
    return oe != 0 && (L.band = oe == 2 ? [
      rn(i, o, s, r, G, -1),
      rn(i, o, s, r, G, 1)
    ] : rn(i, o, s, r, G, oe)), L;
  });
}
function Cp(e) {
  return Tp(Ep, e);
}
function Ep(e, t, n, i, o, s) {
  const r = e.length;
  if (r < 2)
    return null;
  const l = new Path2D();
  if (n(l, e[0], t[0]), r == 2)
    i(l, e[1], t[1]);
  else {
    let h = Array(r), u = Array(r - 1), g = Array(r - 1), p = Array(r - 1);
    for (let b = 0; b < r - 1; b++)
      g[b] = t[b + 1] - t[b], p[b] = e[b + 1] - e[b], u[b] = g[b] / p[b];
    h[0] = u[0];
    for (let b = 1; b < r - 1; b++)
      u[b] === 0 || u[b - 1] === 0 || u[b - 1] > 0 != u[b] > 0 ? h[b] = 0 : (h[b] = 3 * (p[b - 1] + p[b]) / ((2 * p[b] + p[b - 1]) / u[b - 1] + (p[b] + 2 * p[b - 1]) / u[b]), isFinite(h[b]) || (h[b] = 0));
    h[r - 1] = u[r - 2];
    for (let b = 0; b < r - 1; b++)
      o(
        l,
        e[b] + p[b] / 3,
        t[b] + h[b] * p[b] / 3,
        e[b + 1] - p[b] / 3,
        t[b + 1] - h[b + 1] * p[b] / 3,
        e[b + 1],
        t[b + 1]
      );
  }
  return l;
}
const xr = /* @__PURE__ */ new Set();
function Gl() {
  for (let e of xr)
    e.syncRect(!0);
}
ji && (qn(cf, Ei, Gl), qn(hf, Ei, Gl, !0), qn(Qo, Ei, () => {
  Be.pxRatio = he;
}));
const Dp = gh(), Mp = fh();
function Kl(e, t, n, i) {
  return (i ? [e[0], e[1]].concat(e.slice(2)) : [e[0]].concat(e.slice(1))).map((s, r) => $r(s, r, t, n));
}
function Np(e, t) {
  return e.map((n, i) => i == 0 ? {} : De({}, t, n));
}
function $r(e, t, n, i) {
  return De({}, t == 0 ? n : i, e);
}
function mh(e, t, n) {
  return t == null ? Pi : [t, n];
}
const Pp = mh;
function zp(e, t, n) {
  return t == null ? Pi : Xo(t, n, jr, !0);
}
function bh(e, t, n, i) {
  return t == null ? Pi : as(t, n, e.scales[i].log, !1);
}
const Op = bh;
function _h(e, t, n, i) {
  return t == null ? Pi : Ir(t, n, e.scales[i].log, !1);
}
const Fp = _h;
function Hp(e, t, n, i, o) {
  let s = nt(Sl(e), Sl(t)), r = t - e, l = Ht(o / i * r, n);
  do {
    let h = n[l], u = i * h / r;
    if (u >= o && s + (h < 5 ? Sn.get(h) : 0) <= 17)
      return [h, u];
  } while (++l < n.length);
  return [0, 0];
}
function ql(e) {
  let t, n;
  return e = e.replace(/(\d+)px/, (i, o) => (t = Pe((n = +o) * he)) + "px"), [e, t, n];
}
function Lp(e) {
  e.show && [e.font, e.labelFont].forEach((t) => {
    let n = ge(t[2] * he, 1);
    t[0] = t[0].replace(/[0-9.]+px/, n + "px"), t[1] = n;
  });
}
function Be(e, t, n) {
  const i = {
    mode: le(e.mode, 1)
  }, o = i.mode;
  function s(a, c, d, f) {
    let m = c.valToPct(a);
    return f + d * (c.dir == -1 ? 1 - m : m);
  }
  function r(a, c, d, f) {
    let m = c.valToPct(a);
    return f + d * (c.dir == -1 ? m : 1 - m);
  }
  function l(a, c, d, f) {
    return c.ori == 0 ? s(a, c, d, f) : r(a, c, d, f);
  }
  i.valToPosH = s, i.valToPosV = r;
  let h = !1;
  i.status = 0;
  const u = i.root = Tt(Wd);
  if (e.id != null && (u.id = e.id), pt(u, e.class), e.title) {
    let a = Tt(Kd, u);
    a.textContent = e.title;
  }
  const g = Ft("canvas"), p = i.ctx = g.getContext("2d"), b = Tt(qd, u);
  qn("click", b, (a) => {
    a.target === $ && (be != bi || $e != _i) && qe.click(i, a);
  }, !0);
  const w = i.under = Tt(Yd, b);
  b.appendChild(g);
  const $ = i.over = Tt(Zd, b);
  e = zi(e);
  const E = +le(e.pxAlign, 1), F = Wl(E);
  (e.plugins || []).forEach((a) => {
    a.opts && (e = a.opts(i, e) || e);
  });
  const H = e.ms || 1e-3, k = i.series = o == 1 ? Kl(e.series || [], Hl, Ul, !1) : Np(e.series || [null], jl), j = i.axes = Kl(e.axes || [], Fl, Rl, !0), T = i.scales = {}, Q = i.bands = e.bands || [];
  Q.forEach((a) => {
    a.fill = ie(a.fill || null), a.dir = le(a.dir, -1);
  });
  const O = o == 2 ? k[1].facets[0].scale : k[0].scale, X = {
    axes: Fh,
    series: Mh
  }, Y = (e.drawOrder || ["axes", "series"]).map((a) => X[a]);
  function ne(a) {
    const c = a.distr == 3 ? (d) => sn(d > 0 ? d : a.clamp(i, d, a.min, a.max, a.key)) : a.distr == 4 ? (d) => nr(d, a.asinh) : a.distr == 100 ? (d) => a.fwd(d) : (d) => d;
    return (d) => {
      let f = c(d), { _min: m, _max: _ } = a, y = _ - m;
      return (f - m) / y;
    };
  }
  function q(a) {
    let c = T[a];
    if (c == null) {
      let d = (e.scales || po)[a] || po;
      if (d.from != null) {
        q(d.from);
        let f = De({}, T[d.from], d, { key: a });
        f.valToPct = ne(f), T[a] = f;
      } else {
        c = T[a] = De({}, a == O ? rh : wp, d), c.key = a;
        let f = c.time, m = c.range, _ = wn(m);
        if ((a != O || o == 2 && !f) && (_ && (m[0] == null || m[1] == null) && (m = {
          min: m[0] == null ? xl : {
            mode: 1,
            hard: m[0],
            soft: m[0]
          },
          max: m[1] == null ? xl : {
            mode: 1,
            hard: m[1],
            soft: m[1]
          }
        }, _ = !1), !_ && cs(m))) {
          let y = m;
          m = (x, S, D) => S == null ? Pi : Xo(S, D, y);
        }
        c.range = ie(m || (f ? Pp : a == O ? c.distr == 3 ? Op : c.distr == 4 ? Fp : mh : c.distr == 3 ? bh : c.distr == 4 ? _h : zp)), c.auto = ie(_ ? !1 : c.auto), c.clamp = ie(c.clamp || vp), c._min = c._max = null, c.valToPct = ne(c);
      }
    }
  }
  q("x"), q("y"), o == 1 && k.forEach((a) => {
    q(a.scale);
  }), j.forEach((a) => {
    q(a.scale);
  });
  for (let a in e.scales)
    q(a);
  const C = T[O], J = C.distr;
  let L, G;
  C.ori == 0 ? (pt(u, Vd), L = s, G = r) : (pt(u, Gd), L = r, G = s);
  const B = {};
  for (let a in T) {
    let c = T[a];
    (c.min != null || c.max != null) && (B[a] = { min: c.min, max: c.max }, c.min = c.max = null);
  }
  const oe = e.tzDate || ((a) => new Date(Pe(a / H))), U = e.fmtDate || Wr, ot = H == 1 ? Gf(oe) : Yf(oe), ye = Pl(oe, Nl(H == 1 ? Vf : qf, U)), se = Ol(oe, zl(Jf, U)), de = [], ee = i.legend = De({}, ep, e.legend), R = i.cursor = De({}, rp, { drag: { y: o == 2 } }, e.cursor), Me = ee.show, Je = R.show, xe = ee.markers;
  ee.idxs = de, xe.width = ie(xe.width), xe.dash = ie(xe.dash), xe.stroke = ie(xe.stroke), xe.fill = ie(xe.fill);
  let re, Mt, ct, ke = [], Wt = [], en, wt = !1, fn = {};
  if (ee.live) {
    const a = k[1] ? k[1].values : null;
    wt = a != null, en = wt ? a(i, 1, 0) : { _: 0 };
    for (let c in en)
      fn[c] = Lr;
  }
  if (Me)
    if (re = Ft("table", nf, u), ct = Ft("tbody", null, re), ee.mount(i, re), wt) {
      Mt = Ft("thead", null, re, ct);
      let a = Ft("tr", null, Mt);
      Ft("th", null, a);
      for (var ii in en)
        Ft("th", cl, a).textContent = ii;
    } else
      pt(re, sf), ee.live && pt(re, of);
  const oi = { show: !0 }, Wi = { show: !1 };
  function Ao(a, c) {
    if (c == 0 && (wt || !ee.live || o == 2))
      return Pi;
    let d = [], f = Ft("tr", rf, ct, ct.childNodes[c]);
    pt(f, a.class), a.show || pt(f, Vn);
    let m = Ft("th", null, f);
    if (xe.show) {
      let x = Tt(af, m);
      if (c > 0) {
        let S = xe.width(i, c);
        S && (x.style.border = S + "px " + xe.dash(i, c) + " " + xe.stroke(i, c)), x.style.background = xe.fill(i, c);
      }
    }
    let _ = Tt(cl, m);
    a.label instanceof HTMLElement ? _.appendChild(a.label) : _.textContent = a.label, c > 0 && (xe.show || (_.style.color = a.width > 0 ? xe.stroke(i, c) : xe.fill(i, c)), Qe("click", m, (x) => {
      if (R._lock)
        return;
      zn(x);
      let S = k.indexOf(a);
      if ((x.ctrlKey || x.metaKey) != ee.isolate) {
        let D = k.some((N, z) => z > 0 && z != S && N.show);
        k.forEach((N, z) => {
          z > 0 && Kt(z, D ? z == S ? oi : Wi : oi, !0, Ee.setSeries);
        });
      } else
        Kt(S, { show: !a.show }, !0, Ee.setSeries);
    }, !1), li && Qe(fl, m, (x) => {
      R._lock || (zn(x), Kt(k.indexOf(a), wi, !0, Ee.setSeries));
    }, !1));
    for (var y in en) {
      let x = Ft("td", lf, f);
      x.textContent = "--", d.push(x);
    }
    return [f, d];
  }
  const En = /* @__PURE__ */ new Map();
  function Qe(a, c, d, f = !0) {
    const m = En.get(c) || {}, _ = R.bind[a](i, c, d, f);
    _ && (qn(a, c, m[a] = _), En.set(c, m));
  }
  function si(a, c, d) {
    const f = En.get(c) || {};
    for (let m in f)
      (a == null || m == a) && (br(m, c, f[m]), delete f[m]);
    a == null && En.delete(c);
  }
  let tn = 0, Dn = 0, Z = 0, P = 0, me = 0, Ne = 0, ri = me, Mn = Ne, Vt = Z, Nn = P, ht = 0, yt = 0, st = 0, Nt = 0;
  i.bbox = {};
  let ms = !1, To = !1, ai = !1, Pn = !1, Co = !1, xt = !1;
  function bs(a, c, d) {
    (d || a != i.width || c != i.height) && ea(a, c), fi(!1), ai = !0, To = !0, pi();
  }
  function ea(a, c) {
    i.width = tn = Z = a, i.height = Dn = P = c, me = Ne = 0, kh(), Sh();
    let d = i.bbox;
    ht = d.left = Bn(me * he, 0.5), yt = d.top = Bn(Ne * he, 0.5), st = d.width = Bn(Z * he, 0.5), Nt = d.height = Bn(P * he, 0.5);
  }
  const yh = 3;
  function xh() {
    let a = !1, c = 0;
    for (; !a; ) {
      c++;
      let d = zh(c), f = Oh(c);
      a = c == yh || d && f, a || (ea(i.width, i.height), To = !0);
    }
  }
  function $h({ width: a, height: c }) {
    bs(a, c);
  }
  i.setSize = $h;
  function kh() {
    let a = !1, c = !1, d = !1, f = !1;
    j.forEach((m, _) => {
      if (m.show && m._show) {
        let { side: y, _size: x } = m, S = y % 2, D = m.label != null ? m.labelSize : 0, N = x + D;
        N > 0 && (S ? (Z -= N, y == 3 ? (me += N, f = !0) : d = !0) : (P -= N, y == 0 ? (Ne += N, a = !0) : c = !0));
      }
    }), On[0] = a, On[1] = d, On[2] = c, On[3] = f, Z -= pn[1] + pn[3], me += pn[3], P -= pn[2] + pn[0], Ne += pn[0];
  }
  function Sh() {
    let a = me + Z, c = Ne + P, d = me, f = Ne;
    function m(_, y) {
      switch (_) {
        case 1:
          return a += y, a - y;
        case 2:
          return c += y, c - y;
        case 3:
          return d -= y, d + y;
        case 0:
          return f -= y, f + y;
      }
    }
    j.forEach((_, y) => {
      if (_.show && _._show) {
        let x = _.side;
        _._pos = m(x, _._size), _.label != null && (_._lpos = m(x, _.labelSize));
      }
    });
  }
  if (R.dataIdx == null) {
    let a = R.hover, c = a.skip = new Set(a.skip ?? []);
    c.add(void 0);
    let d = a.prox = ie(a.prox), f = a.bias ??= 0;
    R.dataIdx = (m, _, y, x) => {
      if (_ == 0)
        return y;
      let S = y, D = d(m, _, y, x) ?? pe, N = D >= 0 && D < pe, z = C.ori == 0 ? Z : P, K = R.left, ce = t[0], ae = t[_];
      if (c.has(ae[y])) {
        S = null;
        let te = null, V = null, I;
        if (f == 0 || f == -1)
          for (I = y; te == null && I-- > 0; )
            c.has(ae[I]) || (te = I);
        if (f == 0 || f == 1)
          for (I = y; V == null && I++ < ae.length; )
            c.has(ae[I]) || (V = I);
        if (te != null || V != null)
          if (N) {
            let ve = te == null ? -1 / 0 : L(ce[te], C, z, 0), Se = V == null ? 1 / 0 : L(ce[V], C, z, 0), je = K - ve, fe = Se - K;
            je <= fe ? je <= D && (S = te) : fe <= D && (S = V);
          } else
            S = V == null ? te : te == null ? V : y - te <= V - y ? te : V;
      } else N && ze(K - L(ce[y], C, z, 0)) > D && (S = null);
      return S;
    };
  }
  const zn = (a) => {
    R.event = a;
  };
  R.idxs = de, R._lock = !1;
  let Ye = R.points;
  Ye.show = ie(Ye.show), Ye.size = ie(Ye.size), Ye.stroke = ie(Ye.stroke), Ye.width = ie(Ye.width), Ye.fill = ie(Ye.fill);
  const Gt = i.focus = De({}, e.focus || { alpha: 0.3 }, R.focus), li = Gt.prox >= 0, ci = li && Ye.one;
  let $t = [], hi = [], ui = [];
  function ta(a, c) {
    let d = Ye.show(i, c);
    if (d instanceof HTMLElement)
      return pt(d, tf), pt(d, a.class), Jt(d, -10, -10, Z, P), $.insertBefore(d, $t[c]), d;
  }
  function na(a, c) {
    if (o == 1 || c > 0) {
      let d = o == 1 && T[a.scale].time, f = a.value;
      a.value = d ? Cl(f) ? Ol(oe, zl(f, U)) : f || se : f || mp, a.label = a.label || (d ? lp : ap);
    }
    if (ci || c > 0) {
      a.width = a.width == null ? 1 : a.width, a.paths = a.paths || Dp || wf, a.fillTo = ie(a.fillTo || yp), a.pxAlign = +le(a.pxAlign, E), a.pxRound = Wl(a.pxAlign), a.stroke = ie(a.stroke || null), a.fill = ie(a.fill || null), a._stroke = a._fill = a._paths = a._focus = null;
      let d = bp(nt(1, a.width), 1), f = a.points = De({}, {
        size: d,
        width: nt(1, d * 0.2),
        stroke: a.stroke,
        space: d * 2,
        paths: Mp,
        _stroke: null,
        _fill: null
      }, a.points);
      f.show = ie(f.show), f.filter = ie(f.filter), f.fill = ie(f.fill), f.stroke = ie(f.stroke), f.paths = ie(f.paths), f.pxAlign = a.pxAlign;
    }
    if (Me) {
      let d = Ao(a, c);
      ke.splice(c, 0, d[0]), Wt.splice(c, 0, d[1]), ee.values.push(null);
    }
    if (Je) {
      de.splice(c, 0, null);
      let d = null;
      ci ? c == 0 && (d = ta(a, c)) : c > 0 && (d = ta(a, c)), $t.splice(c, 0, d), hi.splice(c, 0, 0), ui.splice(c, 0, 0);
    }
    Ie("addSeries", c);
  }
  function Ah(a, c) {
    c = c ?? k.length, a = o == 1 ? $r(a, c, Hl, Ul) : $r(a, c, {}, jl), k.splice(c, 0, a), na(k[c], c);
  }
  i.addSeries = Ah;
  function Th(a) {
    if (k.splice(a, 1), Me) {
      ee.values.splice(a, 1), Wt.splice(a, 1);
      let c = ke.splice(a, 1)[0];
      si(null, c.firstChild), c.remove();
    }
    Je && (de.splice(a, 1), $t.splice(a, 1)[0].remove(), hi.splice(a, 1), ui.splice(a, 1)), Ie("delSeries", a);
  }
  i.delSeries = Th;
  const On = [!1, !1, !1, !1];
  function Ch(a, c) {
    if (a._show = a.show, a.show) {
      let d = a.side % 2, f = T[a.scale];
      f == null && (a.scale = d ? k[1].scale : O, f = T[a.scale]);
      let m = f.time;
      a.size = ie(a.size), a.space = ie(a.space), a.rotate = ie(a.rotate), wn(a.incrs) && a.incrs.forEach((y) => {
        !Sn.has(y) && Sn.set(y, jc(y));
      }), a.incrs = ie(a.incrs || (f.distr == 2 ? Uf : m ? H == 1 ? Wf : Kf : Wn)), a.splits = ie(a.splits || (m && f.distr == 1 ? ot : f.distr == 3 ? vr : f.distr == 4 ? up : hp)), a.stroke = ie(a.stroke), a.grid.stroke = ie(a.grid.stroke), a.ticks.stroke = ie(a.ticks.stroke), a.border.stroke = ie(a.border.stroke);
      let _ = a.values;
      a.values = // static array of tick values
      wn(_) && !wn(_[0]) ? ie(_) : (
        // temporal
        m ? (
          // config array of fmtDate string tpls
          wn(_) ? Pl(oe, Nl(_, U)) : (
            // fmtDate string tpl
            Cl(_) ? Zf(oe, _) : _ || ye
          )
        ) : _ || cp
      ), a.filter = ie(a.filter || (f.distr >= 3 && f.log == 10 ? pp : f.distr == 3 && f.log == 2 ? gp : Rc)), a.font = ql(a.font), a.labelFont = ql(a.labelFont), a._size = a.size(i, null, c, 0), a._space = a._rotate = a._incrs = a._found = // foundIncrSpace
      a._splits = a._values = null, a._size > 0 && (On[c] = !0, a._el = Tt(Jd, b));
    }
  }
  function Vi(a, c, d, f) {
    let [m, _, y, x] = d, S = c % 2, D = 0;
    return S == 0 && (x || _) && (D = c == 0 && !m || c == 2 && !y ? Pe(Fl.size / 3) : 0), S == 1 && (m || y) && (D = c == 1 && !_ || c == 3 && !x ? Pe(Rl.size / 2) : 0), D;
  }
  const ia = i.padding = (e.padding || [Vi, Vi, Vi, Vi]).map((a) => ie(le(a, Vi))), pn = i._padding = ia.map((a, c) => a(i, c, On, 0));
  let Ke, Fe = null, He = null;
  const Eo = o == 1 ? k[0].idxs : null;
  let Pt = null, Gi = !1;
  function oa(a, c) {
    if (t = a ?? [], i.data = i._data = t, o == 2) {
      Ke = 0;
      for (let d = 1; d < k.length; d++)
        Ke += t[d][0].length;
    } else {
      t.length == 0 && (i.data = i._data = t = [[]]), Pt = t[0], Ke = Pt.length;
      let d = t;
      if (J == 2) {
        d = t.slice();
        let f = d[0] = Array(Ke);
        for (let m = 0; m < Ke; m++)
          f[m] = m;
      }
      i._data = t = d;
    }
    if (fi(!0), Ie("setData"), J == 2 && (ai = !0), c !== !1) {
      let d = C;
      d.auto(i, Gi) ? _s() : mn(O, d.min, d.max), Pn = Pn || R.left >= 0, xt = !0, pi();
    }
  }
  i.setData = oa;
  function _s() {
    Gi = !0;
    let a, c;
    o == 1 && (Ke > 0 ? (Fe = Eo[0] = 0, He = Eo[1] = Ke - 1, a = t[0][Fe], c = t[0][He], J == 2 ? (a = Fe, c = He) : a == c && (J == 3 ? [a, c] = as(a, a, C.log, !1) : J == 4 ? [a, c] = Ir(a, a, C.log, !1) : C.time ? c = a + Pe(86400 / H) : [a, c] = Xo(a, c, jr, !0))) : (Fe = Eo[0] = a = null, He = Eo[1] = c = null)), mn(O, a, c);
  }
  let Do, di, vs, ws, ys, xs, $s, ks, Ss, rt;
  function sa(a, c, d, f, m, _) {
    a ??= ul, d ??= Br, f ??= "butt", m ??= ul, _ ??= "round", a != Do && (p.strokeStyle = Do = a), m != di && (p.fillStyle = di = m), c != vs && (p.lineWidth = vs = c), _ != ys && (p.lineJoin = ys = _), f != xs && (p.lineCap = xs = f), d != ws && p.setLineDash(ws = d);
  }
  function ra(a, c, d, f) {
    c != di && (p.fillStyle = di = c), a != $s && (p.font = $s = a), d != ks && (p.textAlign = ks = d), f != Ss && (p.textBaseline = Ss = f);
  }
  function As(a, c, d, f, m = 0) {
    if (f.length > 0 && a.auto(i, Gi) && (c == null || c.min == null)) {
      let _ = le(Fe, 0), y = le(He, f.length - 1), x = d.min == null ? pf(f, _, y, m, a.distr == 3) : [d.min, d.max];
      a.min = Lt(a.min, d.min = x[0]), a.max = nt(a.max, d.max = x[1]);
    }
  }
  const aa = { min: null, max: null };
  function Eh() {
    for (let f in T) {
      let m = T[f];
      B[f] == null && // scales that have never been set (on init)
      (m.min == null || // or auto scales when the x scale was explicitly set
      B[O] != null && m.auto(i, Gi)) && (B[f] = aa);
    }
    for (let f in T) {
      let m = T[f];
      B[f] == null && m.from != null && B[m.from] != null && (B[f] = aa);
    }
    B[O] != null && fi(!0);
    let a = {};
    for (let f in B) {
      let m = B[f];
      if (m != null) {
        let _ = a[f] = zi(T[f], $f);
        if (m.min != null)
          De(_, m);
        else if (f != O || o == 2)
          if (Ke == 0 && _.from == null) {
            let y = _.range(i, null, null, f);
            _.min = y[0], _.max = y[1];
          } else
            _.min = pe, _.max = -pe;
      }
    }
    if (Ke > 0) {
      k.forEach((f, m) => {
        if (o == 1) {
          let _ = f.scale, y = B[_];
          if (y == null)
            return;
          let x = a[_];
          if (m == 0) {
            let S = x.range(i, x.min, x.max, _);
            x.min = S[0], x.max = S[1], Fe = Ht(x.min, t[0]), He = Ht(x.max, t[0]), He - Fe > 1 && (t[0][Fe] < x.min && Fe++, t[0][He] > x.max && He--), f.min = Pt[Fe], f.max = Pt[He];
          } else f.show && f.auto && As(x, y, f, t[m], f.sorted);
          f.idxs[0] = Fe, f.idxs[1] = He;
        } else if (m > 0 && f.show && f.auto) {
          let [_, y] = f.facets, x = _.scale, S = y.scale, [D, N] = t[m], z = a[x], K = a[S];
          z != null && As(z, B[x], _, D, _.sorted), K != null && As(K, B[S], y, N, y.sorted), f.min = y.min, f.max = y.max;
        }
      });
      for (let f in a) {
        let m = a[f], _ = B[f];
        if (m.from == null && (_ == null || _.min == null)) {
          let y = m.range(
            i,
            m.min == pe ? null : m.min,
            m.max == -pe ? null : m.max,
            f
          );
          m.min = y[0], m.max = y[1];
        }
      }
    }
    for (let f in a) {
      let m = a[f];
      if (m.from != null) {
        let _ = a[m.from];
        if (_.min == null)
          m.min = m.max = null;
        else {
          let y = m.range(i, _.min, _.max, f);
          m.min = y[0], m.max = y[1];
        }
      }
    }
    let c = {}, d = !1;
    for (let f in a) {
      let m = a[f], _ = T[f];
      if (_.min != m.min || _.max != m.max) {
        _.min = m.min, _.max = m.max;
        let y = _.distr;
        _._min = y == 3 ? sn(_.min) : y == 4 ? nr(_.min, _.asinh) : y == 100 ? _.fwd(_.min) : _.min, _._max = y == 3 ? sn(_.max) : y == 4 ? nr(_.max, _.asinh) : y == 100 ? _.fwd(_.max) : _.max, c[f] = d = !0;
      }
    }
    if (d) {
      k.forEach((f, m) => {
        o == 2 ? m > 0 && c.y && (f._paths = null) : c[f.scale] && (f._paths = null);
      });
      for (let f in c)
        ai = !0, Ie("setScale", f);
      Je && R.left >= 0 && (Pn = xt = !0);
    }
    for (let f in B)
      B[f] = null;
  }
  function Dh(a) {
    let c = _r(Fe - 1, 0, Ke - 1), d = _r(He + 1, 0, Ke - 1);
    for (; a[c] == null && c > 0; )
      c--;
    for (; a[d] == null && d < Ke - 1; )
      d++;
    return [c, d];
  }
  function Mh() {
    if (Ke > 0) {
      let a = k.some((c) => c._focus) && rt != Gt.alpha;
      a && (p.globalAlpha = rt = Gt.alpha), k.forEach((c, d) => {
        if (d > 0 && c.show && (la(d, !1), la(d, !0), c._paths == null)) {
          let f = rt;
          rt != c.alpha && (p.globalAlpha = rt = c.alpha);
          let m = o == 2 ? [0, t[d][0].length - 1] : Dh(t[d]);
          c._paths = c.paths(i, d, m[0], m[1]), rt != f && (p.globalAlpha = rt = f);
        }
      }), k.forEach((c, d) => {
        if (d > 0 && c.show) {
          let f = rt;
          rt != c.alpha && (p.globalAlpha = rt = c.alpha), c._paths != null && ca(d, !1);
          {
            let m = c._paths != null ? c._paths.gaps : null, _ = c.points.show(i, d, Fe, He, m), y = c.points.filter(i, d, _, m);
            (_ || y) && (c.points._paths = c.points.paths(i, d, Fe, He, y), ca(d, !0));
          }
          rt != f && (p.globalAlpha = rt = f), Ie("drawSeries", d);
        }
      }), a && (p.globalAlpha = rt = 1);
    }
  }
  function la(a, c) {
    let d = c ? k[a].points : k[a];
    d._stroke = d.stroke(i, a), d._fill = d.fill(i, a);
  }
  function ca(a, c) {
    let d = c ? k[a].points : k[a], {
      stroke: f,
      fill: m,
      clip: _,
      flags: y,
      _stroke: x = d._stroke,
      _fill: S = d._fill,
      _width: D = d.width
    } = d._paths;
    D = ge(D * he, 3);
    let N = null, z = D % 2 / 2;
    c && S == null && (S = D > 0 ? "#fff" : x);
    let K = d.pxAlign == 1 && z > 0;
    if (K && p.translate(z, z), !c) {
      let ce = ht - D / 2, ae = yt - D / 2, te = st + D, V = Nt + D;
      N = new Path2D(), N.rect(ce, ae, te, V);
    }
    c ? Ts(x, D, d.dash, d.cap, S, f, m, y, _) : Nh(a, x, D, d.dash, d.cap, S, f, m, y, N, _), K && p.translate(-z, -z);
  }
  function Nh(a, c, d, f, m, _, y, x, S, D, N) {
    let z = !1;
    S != 0 && Q.forEach((K, ce) => {
      if (K.series[0] == a) {
        let ae = k[K.series[1]], te = t[K.series[1]], V = (ae._paths || po).band;
        wn(V) && (V = K.dir == 1 ? V[0] : V[1]);
        let I, ve = null;
        ae.show && V && mf(te, Fe, He) ? (ve = K.fill(i, ce) || _, I = ae._paths.clip) : V = null, Ts(c, d, f, m, ve, y, x, S, D, N, I, V), z = !0;
      }
    }), z || Ts(c, d, f, m, _, y, x, S, D, N);
  }
  const ha = Oi | yr;
  function Ts(a, c, d, f, m, _, y, x, S, D, N, z) {
    sa(a, c, d, f, m), (S || D || z) && (p.save(), S && p.clip(S), D && p.clip(D)), z ? (x & ha) == ha ? (p.clip(z), N && p.clip(N), No(m, y), Mo(a, _, c)) : x & yr ? (No(m, y), p.clip(z), Mo(a, _, c)) : x & Oi && (p.save(), p.clip(z), N && p.clip(N), No(m, y), p.restore(), Mo(a, _, c)) : (No(m, y), Mo(a, _, c)), (S || D || z) && p.restore();
  }
  function Mo(a, c, d) {
    d > 0 && (c instanceof Map ? c.forEach((f, m) => {
      p.strokeStyle = Do = m, p.stroke(f);
    }) : c != null && a && p.stroke(c));
  }
  function No(a, c) {
    c instanceof Map ? c.forEach((d, f) => {
      p.fillStyle = di = f, p.fill(d);
    }) : c != null && a && p.fill(c);
  }
  function Ph(a, c, d, f) {
    let m = j[a], _;
    if (f <= 0)
      _ = [0, 0];
    else {
      let y = m._space = m.space(i, a, c, d, f), x = m._incrs = m.incrs(i, a, c, d, f, y);
      _ = Hp(c, d, x, f, y);
    }
    return m._found = _;
  }
  function Cs(a, c, d, f, m, _, y, x, S, D) {
    let N = y % 2 / 2;
    E == 1 && p.translate(N, N), sa(x, y, S, D, x), p.beginPath();
    let z, K, ce, ae, te = m + (f == 0 || f == 3 ? -_ : _);
    d == 0 ? (K = m, ae = te) : (z = m, ce = te);
    for (let V = 0; V < a.length; V++)
      c[V] != null && (d == 0 ? z = ce = a[V] : K = ae = a[V], p.moveTo(z, K), p.lineTo(ce, ae));
    p.stroke(), E == 1 && p.translate(-N, -N);
  }
  function zh(a) {
    let c = !0;
    return j.forEach((d, f) => {
      if (!d.show)
        return;
      let m = T[d.scale];
      if (m.min == null) {
        d._show && (c = !1, d._show = !1, fi(!1));
        return;
      } else
        d._show || (c = !1, d._show = !0, fi(!1));
      let _ = d.side, y = _ % 2, { min: x, max: S } = m, [D, N] = Ph(f, x, S, y == 0 ? Z : P);
      if (N == 0)
        return;
      let z = m.distr == 2, K = d._splits = d.splits(i, f, x, S, D, N, z), ce = m.distr == 2 ? K.map((I) => Pt[I]) : K, ae = m.distr == 2 ? Pt[K[1]] - Pt[K[0]] : D, te = d._values = d.values(i, d.filter(i, ce, f, N, ae), f, N, ae);
      d._rotate = _ == 2 ? d.rotate(i, te, f, N) : 0;
      let V = d._size;
      d._size = Ct(d.size(i, te, f, a)), V != null && d._size != V && (c = !1);
    }), c;
  }
  function Oh(a) {
    let c = !0;
    return ia.forEach((d, f) => {
      let m = d(i, f, On, a);
      m != pn[f] && (c = !1), pn[f] = m;
    }), c;
  }
  function Fh() {
    for (let a = 0; a < j.length; a++) {
      let c = j[a];
      if (!c.show || !c._show)
        continue;
      let d = c.side, f = d % 2, m, _, y = c.stroke(i, a), x = d == 0 || d == 3 ? -1 : 1, [S, D] = c._found;
      if (c.label != null) {
        let et = c.labelGap * x, ft = Pe((c._lpos + et) * he);
        ra(c.labelFont[0], y, "center", d == 2 ? no : hl), p.save(), f == 1 ? (m = _ = 0, p.translate(
          ft,
          Pe(yt + Nt / 2)
        ), p.rotate((d == 3 ? -Go : Go) / 2)) : (m = Pe(ht + st / 2), _ = ft);
        let Ln = Hc(c.label) ? c.label(i, a, S, D) : c.label;
        p.fillText(Ln, m, _), p.restore();
      }
      if (D == 0)
        continue;
      let N = T[c.scale], z = f == 0 ? st : Nt, K = f == 0 ? ht : yt, ce = c._splits, ae = N.distr == 2 ? ce.map((et) => Pt[et]) : ce, te = N.distr == 2 ? Pt[ce[1]] - Pt[ce[0]] : S, V = c.ticks, I = c.border, ve = V.show ? V.size : 0, Se = Pe(ve * he), je = Pe((c.alignTo == 2 ? c._size - ve - c.gap : c.gap) * he), fe = c._rotate * -Go / 180, Ae = F(c._pos * he), ut = (Se + je) * x, Xe = Ae + ut;
      _ = f == 0 ? Xe : 0, m = f == 1 ? Xe : 0;
      let kt = c.font[0], zt = c.align == 1 ? Si : c.align == 2 ? Xs : fe > 0 ? Si : fe < 0 ? Xs : f == 0 ? "center" : d == 3 ? Xs : Si, Yt = fe || f == 1 ? "middle" : d == 2 ? no : hl;
      ra(kt, y, zt, Yt);
      let dt = c.font[1] * c.lineGap, St = ce.map((et) => F(l(et, N, z, K))), Ot = c._values;
      for (let et = 0; et < Ot.length; et++) {
        let ft = Ot[et];
        if (ft != null) {
          f == 0 ? m = St[et] : _ = St[et], ft = "" + ft;
          let Ln = ft.indexOf(`
`) == -1 ? [ft] : ft.split(/\n/gm);
          for (let tt = 0; tt < Ln.length; tt++) {
            let Ea = Ln[tt];
            fe ? (p.save(), p.translate(m, _ + tt * dt), p.rotate(fe), p.fillText(Ea, 0, 0), p.restore()) : p.fillText(Ea, m, _ + tt * dt);
          }
        }
      }
      V.show && Cs(
        St,
        V.filter(i, ae, a, D, te),
        f,
        d,
        Ae,
        Se,
        ge(V.width * he, 3),
        V.stroke(i, a),
        V.dash,
        V.cap
      );
      let Zt = c.grid;
      Zt.show && Cs(
        St,
        Zt.filter(i, ae, a, D, te),
        f,
        f == 0 ? 2 : 1,
        f == 0 ? yt : ht,
        f == 0 ? Nt : st,
        ge(Zt.width * he, 3),
        Zt.stroke(i, a),
        Zt.dash,
        Zt.cap
      ), I.show && Cs(
        [Ae],
        [1],
        f == 0 ? 1 : 0,
        f == 0 ? 1 : 2,
        f == 1 ? yt : ht,
        f == 1 ? Nt : st,
        ge(I.width * he, 3),
        I.stroke(i, a),
        I.dash,
        I.cap
      );
    }
    Ie("drawAxes");
  }
  function fi(a) {
    k.forEach((c, d) => {
      d > 0 && (c._paths = null, a && (o == 1 ? (c.min = null, c.max = null) : c.facets.forEach((f) => {
        f.min = null, f.max = null;
      })));
    });
  }
  let Po = !1, Es = !1, Ki = [];
  function Hh() {
    Es = !1;
    for (let a = 0; a < Ki.length; a++)
      Ie(...Ki[a]);
    Ki.length = 0;
  }
  function pi() {
    Po || (Df(ua), Po = !0);
  }
  function Lh(a, c = !1) {
    Po = !0, Es = c, a(i), ua(), c && Ki.length > 0 && queueMicrotask(Hh);
  }
  i.batch = Lh;
  function ua() {
    if (ms && (Eh(), ms = !1), ai && (xh(), ai = !1), To) {
      if (we(w, Si, me), we(w, no, Ne), we(w, ro, Z), we(w, ao, P), we($, Si, me), we($, no, Ne), we($, ro, Z), we($, ao, P), we(b, ro, tn), we(b, ao, Dn), g.width = Pe(tn * he), g.height = Pe(Dn * he), j.forEach(({ _el: a, _show: c, _size: d, _pos: f, side: m }) => {
        if (a != null)
          if (c) {
            let _ = m === 3 || m === 0 ? d : 0, y = m % 2 == 1;
            we(a, y ? "left" : "top", f - _), we(a, y ? "width" : "height", d), we(a, y ? "top" : "left", y ? Ne : me), we(a, y ? "height" : "width", y ? P : Z), mr(a, Vn);
          } else
            pt(a, Vn);
      }), Do = di = vs = ys = xs = $s = ks = Ss = ws = null, rt = 1, Zi(!0), me != ri || Ne != Mn || Z != Vt || P != Nn) {
        fi(!1);
        let a = Z / Vt, c = P / Nn;
        if (Je && !Pn && R.left >= 0) {
          R.left *= a, R.top *= c, gi && Jt(gi, Pe(R.left), 0, Z, P), mi && Jt(mi, 0, Pe(R.top), Z, P);
          for (let d = 0; d < $t.length; d++) {
            let f = $t[d];
            f != null && (hi[d] *= a, ui[d] *= c, Jt(f, Ct(hi[d]), Ct(ui[d]), Z, P));
          }
        }
        if (_e.show && !Co && _e.left >= 0 && _e.width > 0) {
          _e.left *= a, _e.width *= a, _e.top *= c, _e.height *= c;
          for (let d in Os)
            we(vi, d, _e[d]);
        }
        ri = me, Mn = Ne, Vt = Z, Nn = P;
      }
      Ie("setSize"), To = !1;
    }
    tn > 0 && Dn > 0 && (p.clearRect(0, 0, g.width, g.height), Ie("drawClear"), Y.forEach((a) => a()), Ie("draw")), _e.show && Co && (zo(_e), Co = !1), Je && Pn && (Hn(null, !0, !1), Pn = !1), ee.show && ee.live && xt && (Ps(), xt = !1), h || (h = !0, i.status = 1, Ie("ready")), Gi = !1, Po = !1;
  }
  i.redraw = (a, c) => {
    ai = c || !1, a !== !1 ? mn(O, C.min, C.max) : pi();
  };
  function Ds(a, c) {
    let d = T[a];
    if (d.from == null) {
      if (Ke == 0) {
        let f = d.range(i, c.min, c.max, a);
        c.min = f[0], c.max = f[1];
      }
      if (c.min > c.max) {
        let f = c.min;
        c.min = c.max, c.max = f;
      }
      if (Ke > 1 && c.min != null && c.max != null && c.max - c.min < 1e-16)
        return;
      a == O && d.distr == 2 && Ke > 0 && (c.min = Ht(c.min, t[0]), c.max = Ht(c.max, t[0]), c.min == c.max && c.max++), B[a] = c, ms = !0, pi();
    }
  }
  i.setScale = Ds;
  let Ms, Ns, gi, mi, da, fa, bi, _i, pa, ga, be, $e, gn = !1;
  const qe = R.drag;
  let Le = qe.x, Re = qe.y;
  Je && (R.x && (Ms = Tt(Xd, $)), R.y && (Ns = Tt(ef, $)), C.ori == 0 ? (gi = Ms, mi = Ns) : (gi = Ns, mi = Ms), be = R.left, $e = R.top);
  const _e = i.select = De({
    show: !0,
    over: !0,
    left: 0,
    width: 0,
    top: 0,
    height: 0
  }, e.select), vi = _e.show ? Tt(Qd, _e.over ? $ : w) : null;
  function zo(a, c) {
    if (_e.show) {
      for (let d in a)
        _e[d] = a[d], d in Os && we(vi, d, a[d]);
      c !== !1 && Ie("setSelect");
    }
  }
  i.setSelect = zo;
  function Rh(a) {
    if (k[a].show)
      Me && mr(ke[a], Vn);
    else if (Me && pt(ke[a], Vn), Je) {
      let d = ci ? $t[0] : $t[a];
      d != null && Jt(d, -10, -10, Z, P);
    }
  }
  function mn(a, c, d) {
    Ds(a, { min: c, max: d });
  }
  function Kt(a, c, d, f) {
    c.focus != null && Wh(a), c.show != null && k.forEach((m, _) => {
      _ > 0 && (a == _ || a == null) && (m.show = c.show, Rh(_), o == 2 ? (mn(m.facets[0].scale, null, null), mn(m.facets[1].scale, null, null)) : mn(m.scale, null, null), pi());
    }), d !== !1 && Ie("setSeries", a, c), f && Ji("setSeries", i, a, c);
  }
  i.setSeries = Kt;
  function Ih(a, c) {
    De(Q[a], c);
  }
  function jh(a, c) {
    a.fill = ie(a.fill || null), a.dir = le(a.dir, -1), c = c ?? Q.length, Q.splice(c, 0, a);
  }
  function Uh(a) {
    a == null ? Q.length = 0 : Q.splice(a, 1);
  }
  i.addBand = jh, i.setBand = Ih, i.delBand = Uh;
  function Bh(a, c) {
    k[a].alpha = c, Je && $t[a] != null && ($t[a].style.opacity = c), Me && ke[a] && (ke[a].style.opacity = c);
  }
  let nn, bn, Fn;
  const wi = { focus: !0 };
  function Wh(a) {
    if (a != Fn) {
      let c = a == null, d = Gt.alpha != 1;
      k.forEach((f, m) => {
        if (o == 1 || m > 0) {
          let _ = c || m == 0 || m == a;
          f._focus = c ? null : _, d && Bh(m, _ ? 1 : Gt.alpha);
        }
      }), Fn = a, d && pi();
    }
  }
  Me && li && Qe(pl, re, (a) => {
    R._lock || (zn(a), Fn != null && Kt(null, wi, !0, Ee.setSeries));
  });
  function qt(a, c, d) {
    let f = T[c];
    d && (a = a / he - (f.ori == 1 ? Ne : me));
    let m = Z;
    f.ori == 1 && (m = P, a = m - a), f.dir == -1 && (a = m - a);
    let _ = f._min, y = f._max, x = a / m, S = _ + (y - _) * x, D = f.distr;
    return D == 3 ? Ni(10, S) : D == 4 ? _f(S, f.asinh) : D == 100 ? f.bwd(S) : S;
  }
  function Vh(a, c) {
    let d = qt(a, O, c);
    return Ht(d, t[0], Fe, He);
  }
  i.valToIdx = (a) => Ht(a, t[0]), i.posToIdx = Vh, i.posToVal = qt, i.valToPos = (a, c, d) => T[c].ori == 0 ? s(
    a,
    T[c],
    d ? st : Z,
    d ? ht : 0
  ) : r(
    a,
    T[c],
    d ? Nt : P,
    d ? yt : 0
  ), i.setCursor = (a, c, d) => {
    be = a.left, $e = a.top, Hn(null, c, d);
  };
  function ma(a, c) {
    we(vi, Si, _e.left = a), we(vi, ro, _e.width = c);
  }
  function ba(a, c) {
    we(vi, no, _e.top = a), we(vi, ao, _e.height = c);
  }
  let qi = C.ori == 0 ? ma : ba, Yi = C.ori == 1 ? ma : ba;
  function Gh() {
    if (Me && ee.live)
      for (let a = o == 2 ? 1 : 0; a < k.length; a++) {
        if (a == 0 && wt)
          continue;
        let c = ee.values[a], d = 0;
        for (let f in c)
          Wt[a][d++].firstChild.nodeValue = c[f];
      }
  }
  function Ps(a, c) {
    if (a != null && (a.idxs ? a.idxs.forEach((d, f) => {
      de[f] = d;
    }) : xf(a.idx) || de.fill(a.idx), ee.idx = de[0]), Me && ee.live) {
      for (let d = 0; d < k.length; d++)
        (d > 0 || o == 1 && !wt) && Kh(d, de[d]);
      Gh();
    }
    xt = !1, c !== !1 && Ie("setLegend");
  }
  i.setLegend = Ps;
  function Kh(a, c) {
    let d = k[a], f = a == 0 && J == 2 ? Pt : t[a], m;
    wt ? m = d.values(i, a, c) ?? fn : (m = d.value(i, c == null ? null : f[c], a, c), m = m == null ? fn : { _: m }), ee.values[a] = m;
  }
  function Hn(a, c, d) {
    pa = be, ga = $e, [be, $e] = R.move(i, be, $e), R.left = be, R.top = $e, Je && (gi && Jt(gi, Pe(be), 0, Z, P), mi && Jt(mi, 0, Pe($e), Z, P));
    let f, m = Fe > He;
    nn = pe, bn = null;
    let _ = C.ori == 0 ? Z : P, y = C.ori == 1 ? Z : P;
    if (be < 0 || Ke == 0 || m) {
      f = R.idx = null;
      for (let x = 0; x < k.length; x++) {
        let S = $t[x];
        S != null && Jt(S, -10, -10, Z, P);
      }
      li && Kt(null, wi, !0, a == null && Ee.setSeries), ee.live && (de.fill(f), xt = !0);
    } else {
      let x, S, D;
      o == 1 && (x = C.ori == 0 ? be : $e, S = qt(x, O), f = R.idx = Ht(S, t[0], Fe, He), D = L(t[0][f], C, _, 0));
      let N = -10, z = -10, K = 0, ce = 0, ae = !0, te = "", V = "";
      for (let I = o == 2 ? 1 : 0; I < k.length; I++) {
        let ve = k[I], Se = de[I], je = Se == null ? null : o == 1 ? t[I][Se] : t[I][1][Se], fe = R.dataIdx(i, I, f, S), Ae = fe == null ? null : o == 1 ? t[I][fe] : t[I][1][fe];
        if (xt = xt || Ae != je || fe != Se, de[I] = fe, I > 0 && ve.show) {
          let ut = fe == null ? -10 : fe == f ? D : L(o == 1 ? t[0][fe] : t[I][0][fe], C, _, 0), Xe = Ae == null ? -10 : G(Ae, o == 1 ? T[ve.scale] : T[ve.facets[1].scale], y, 0);
          if (li && Ae != null) {
            let kt = C.ori == 1 ? be : $e, zt = ze(Gt.dist(i, I, fe, Xe, kt));
            if (zt < nn) {
              let Yt = Gt.bias;
              if (Yt != 0) {
                let dt = qt(kt, ve.scale), St = Ae >= 0 ? 1 : -1, Ot = dt >= 0 ? 1 : -1;
                Ot == St && (Ot == 1 ? Yt == 1 ? Ae >= dt : Ae <= dt : (
                  // >= 0
                  Yt == 1 ? Ae <= dt : Ae >= dt
                )) && (nn = zt, bn = I);
              } else
                nn = zt, bn = I;
            }
          }
          if (xt || ci) {
            let kt, zt;
            C.ori == 0 ? (kt = ut, zt = Xe) : (kt = Xe, zt = ut);
            let Yt, dt, St, Ot, Zt, et, ft = !0, Ln = Ye.bbox;
            if (Ln != null) {
              ft = !1;
              let tt = Ln(i, I);
              St = tt.left, Ot = tt.top, Yt = tt.width, dt = tt.height;
            } else
              St = kt, Ot = zt, Yt = dt = Ye.size(i, I);
            if (et = Ye.fill(i, I), Zt = Ye.stroke(i, I), ci)
              I == bn && nn <= Gt.prox && (N = St, z = Ot, K = Yt, ce = dt, ae = ft, te = et, V = Zt);
            else {
              let tt = $t[I];
              tt != null && (hi[I] = St, ui[I] = Ot, yl(tt, Yt, dt, ft), vl(tt, et, Zt), Jt(tt, Ct(St), Ct(Ot), Z, P));
            }
          }
        }
      }
      if (ci) {
        let I = Gt.prox, ve = Fn == null ? nn <= I : nn > I || bn != Fn;
        if (xt || ve) {
          let Se = $t[0];
          Se != null && (hi[0] = N, ui[0] = z, yl(Se, K, ce, ae), vl(Se, te, V), Jt(Se, Ct(N), Ct(z), Z, P));
        }
      }
    }
    if (_e.show && gn)
      if (a != null) {
        let [x, S] = Ee.scales, [D, N] = Ee.match, [z, K] = a.cursor.sync.scales, ce = a.cursor.drag;
        if (Le = ce._x, Re = ce._y, Le || Re) {
          let { left: ae, top: te, width: V, height: I } = a.select, ve = a.scales[z].ori, Se = a.posToVal, je, fe, Ae, ut, Xe, kt = x != null && D(x, z), zt = S != null && N(S, K);
          kt && Le ? (ve == 0 ? (je = ae, fe = V) : (je = te, fe = I), Ae = T[x], ut = L(Se(je, z), Ae, _, 0), Xe = L(Se(je + fe, z), Ae, _, 0), qi(Lt(ut, Xe), ze(Xe - ut))) : qi(0, _), zt && Re ? (ve == 1 ? (je = ae, fe = V) : (je = te, fe = I), Ae = T[S], ut = G(Se(je, K), Ae, y, 0), Xe = G(Se(je + fe, K), Ae, y, 0), Yi(Lt(ut, Xe), ze(Xe - ut))) : Yi(0, y);
        } else
          Fs();
      } else {
        let x = ze(pa - da), S = ze(ga - fa);
        if (C.ori == 1) {
          let K = x;
          x = S, S = K;
        }
        Le = qe.x && x >= qe.dist, Re = qe.y && S >= qe.dist;
        let D = qe.uni;
        D != null ? Le && Re && (Le = x >= D, Re = S >= D, !Le && !Re && (S > x ? Re = !0 : Le = !0)) : qe.x && qe.y && (Le || Re) && (Le = Re = !0);
        let N, z;
        Le && (C.ori == 0 ? (N = bi, z = be) : (N = _i, z = $e), qi(Lt(N, z), ze(z - N)), Re || Yi(0, y)), Re && (C.ori == 1 ? (N = bi, z = be) : (N = _i, z = $e), Yi(Lt(N, z), ze(z - N)), Le || qi(0, _)), !Le && !Re && (qi(0, 0), Yi(0, 0));
      }
    if (qe._x = Le, qe._y = Re, a == null) {
      if (d) {
        if (Ca != null) {
          let [x, S] = Ee.scales;
          Ee.values[0] = x != null ? qt(C.ori == 0 ? be : $e, x) : null, Ee.values[1] = S != null ? qt(C.ori == 1 ? be : $e, S) : null;
        }
        Ji(er, i, be, $e, Z, P, f);
      }
      if (li) {
        let x = d && Ee.setSeries, S = Gt.prox;
        Fn == null ? nn <= S && Kt(bn, wi, !0, x) : nn > S ? Kt(null, wi, !0, x) : bn != Fn && Kt(bn, wi, !0, x);
      }
    }
    xt && (ee.idx = f, Ps()), c !== !1 && Ie("setCursor");
  }
  let _n = null;
  Object.defineProperty(i, "rect", {
    get() {
      return _n == null && Zi(!1), _n;
    }
  });
  function Zi(a = !1) {
    a ? _n = null : (_n = $.getBoundingClientRect(), Ie("syncRect", _n));
  }
  function _a(a, c, d, f, m, _, y) {
    R._lock || gn && a != null && a.movementX == 0 && a.movementY == 0 || (zs(a, c, d, f, m, _, y, !1, a != null), a != null ? Hn(null, !0, !0) : Hn(c, !0, !1));
  }
  function zs(a, c, d, f, m, _, y, x, S) {
    if (_n == null && Zi(!1), zn(a), a != null)
      d = a.clientX - _n.left, f = a.clientY - _n.top;
    else {
      if (d < 0 || f < 0) {
        be = -10, $e = -10;
        return;
      }
      let [D, N] = Ee.scales, z = c.cursor.sync, [K, ce] = z.values, [ae, te] = z.scales, [V, I] = Ee.match, ve = c.axes[0].side % 2 == 1, Se = C.ori == 0 ? Z : P, je = C.ori == 1 ? Z : P, fe = ve ? _ : m, Ae = ve ? m : _, ut = ve ? f : d, Xe = ve ? d : f;
      if (ae != null ? d = V(D, ae) ? l(K, T[D], Se, 0) : -10 : d = Se * (ut / fe), te != null ? f = I(N, te) ? l(ce, T[N], je, 0) : -10 : f = je * (Xe / Ae), C.ori == 1) {
        let kt = d;
        d = f, f = kt;
      }
    }
    S && (c == null || c.cursor.event.type == er) && ((d <= 1 || d >= Z - 1) && (d = Bn(d, Z)), (f <= 1 || f >= P - 1) && (f = Bn(f, P))), x ? (da = d, fa = f, [bi, _i] = R.move(i, d, f)) : (be = d, $e = f);
  }
  const Os = {
    width: 0,
    height: 0,
    left: 0,
    top: 0
  };
  function Fs() {
    zo(Os, !1);
  }
  let va, wa, ya, xa;
  function $a(a, c, d, f, m, _, y) {
    gn = !0, Le = Re = qe._x = qe._y = !1, zs(a, c, d, f, m, _, y, !0, !1), a != null && (Qe(tr, pr, ka, !1), Ji(dl, i, bi, _i, Z, P, null));
    let { left: x, top: S, width: D, height: N } = _e;
    va = x, wa = S, ya = D, xa = N;
  }
  function ka(a, c, d, f, m, _, y) {
    gn = qe._x = qe._y = !1, zs(a, c, d, f, m, _, y, !1, !0);
    let { left: x, top: S, width: D, height: N } = _e, z = D > 0 || N > 0, K = va != x || wa != S || ya != D || xa != N;
    if (z && K && zo(_e), qe.setScale && z && K) {
      let ce = x, ae = D, te = S, V = N;
      if (C.ori == 1 && (ce = S, ae = N, te = x, V = D), Le && mn(
        O,
        qt(ce, O),
        qt(ce + ae, O)
      ), Re)
        for (let I in T) {
          let ve = T[I];
          I != O && ve.from == null && ve.min != pe && mn(
            I,
            qt(te + V, I),
            qt(te, I)
          );
        }
      Fs();
    } else R.lock && (R._lock = !R._lock, Hn(c, !0, a != null));
    a != null && (si(tr, pr), Ji(tr, i, be, $e, Z, P, null));
  }
  function qh(a, c, d, f, m, _, y) {
    if (R._lock)
      return;
    zn(a);
    let x = gn;
    if (gn) {
      let S = !0, D = !0, N = 10, z, K;
      C.ori == 0 ? (z = Le, K = Re) : (z = Re, K = Le), z && K && (S = be <= N || be >= Z - N, D = $e <= N || $e >= P - N), z && S && (be = be < bi ? 0 : Z), K && D && ($e = $e < _i ? 0 : P), Hn(null, !0, !0), gn = !1;
    }
    be = -10, $e = -10, de.fill(null), Hn(null, !0, !0), x && (gn = x);
  }
  function Sa(a, c, d, f, m, _, y) {
    R._lock || (zn(a), _s(), Fs(), a != null && Ji(gl, i, be, $e, Z, P, null));
  }
  function Aa() {
    j.forEach(Lp), bs(i.width, i.height, !0);
  }
  qn(Qo, Ei, Aa);
  const yi = {};
  yi.mousedown = $a, yi.mousemove = _a, yi.mouseup = ka, yi.dblclick = Sa, yi.setSeries = (a, c, d, f) => {
    let m = Ee.match[2];
    d = m(i, c, d), d != -1 && Kt(d, f, !0, !1);
  }, Je && (Qe(dl, $, $a), Qe(er, $, _a), Qe(fl, $, (a) => {
    zn(a), Zi(!1);
  }), Qe(pl, $, qh), Qe(gl, $, Sa), xr.add(i), i.syncRect = Zi);
  const Oo = i.hooks = e.hooks || {};
  function Ie(a, c, d) {
    Es ? Ki.push([a, c, d]) : a in Oo && Oo[a].forEach((f) => {
      f.call(null, i, c, d);
    });
  }
  (e.plugins || []).forEach((a) => {
    for (let c in a.hooks)
      Oo[c] = (Oo[c] || []).concat(a.hooks[c]);
  });
  const Ta = (a, c, d) => d, Ee = De({
    key: null,
    setSeries: !1,
    filters: {
      pub: Al,
      sub: Al
    },
    scales: [O, k[1] ? k[1].scale : null],
    match: [Tl, Tl, Ta],
    values: [null, null]
  }, R.sync);
  Ee.match.length == 2 && Ee.match.push(Ta), R.sync = Ee;
  const Ca = Ee.key, Hs = ah(Ca);
  function Ji(a, c, d, f, m, _, y) {
    Ee.filters.pub(a, c, d, f, m, _, y) && Hs.pub(a, c, d, f, m, _, y);
  }
  Hs.sub(i);
  function Yh(a, c, d, f, m, _, y) {
    Ee.filters.sub(a, c, d, f, m, _, y) && yi[a](null, c, d, f, m, _, y);
  }
  i.pub = Yh;
  function Zh() {
    Hs.unsub(i), xr.delete(i), En.clear(), br(Qo, Ei, Aa), u.remove(), re == null || re.remove(), Ie("destroy");
  }
  i.destroy = Zh;
  function Ls() {
    Ie("init", e, t), oa(t || e.data, !1), B[O] ? Ds(O, B[O]) : _s(), Co = _e.show && (_e.width > 0 || _e.height > 0), Pn = xt = !0, bs(e.width, e.height);
  }
  return k.forEach(na), j.forEach(Ch), n ? n instanceof HTMLElement ? (n.appendChild(u), Ls()) : n(i, Ls) : Ls(), i;
}
Be.assign = De;
Be.fmtNum = Ur;
Be.rangeNum = Xo;
Be.rangeLog = as;
Be.rangeAsinh = Ir;
Be.orient = ei;
Be.pxRatio = he;
Be.join = Ef;
Be.fmtDate = Wr, Be.tzDate = If;
Be.sync = ah;
{
  Be.addGap = xp, Be.clipGaps = hs;
  let e = Be.paths = {
    points: fh
  };
  e.linear = gh, e.stepped = Sp, e.bars = Ap, e.spline = Cp;
}
const Rp = 24;
async function Ip(e, t, n, i) {
  const o = new Date(Date.now() - n * 60 * 60 * 1e3), s = {};
  return e.connection.subscribeMessage(
    (r) => {
      const l = r.states ?? {}, h = (Date.now() - n * 60 * 60 * 1e3) / 1e3;
      for (const [u, g] of Object.entries(l)) {
        const p = s[u] ?? [];
        s[u] = jp([...p, ...g], h);
      }
      i(s);
    },
    {
      type: "history/stream",
      start_time: o.toISOString(),
      entity_ids: t,
      minimal_response: !1,
      no_attributes: !0,
      // Default is `true`. We want every state change (action transitions,
      // each effective_low recalc) — the chart's whole purpose is showing
      // those events. The volume is manageable: a typical zone fires a
      // few state changes per minute.
      significant_changes_only: !1
    },
    { resubscribe: !1 }
  );
}
function jp(e, t) {
  const n = [...e].sort((r, l) => r.lu - l.lu), i = n.filter((r) => r.lu >= t), o = n.filter((r) => r.lu < t), s = o[o.length - 1];
  return s && (i.length === 0 || i[0].lu > t) && i.unshift({ ...s, lu: t }), i;
}
function oo(e) {
  if (!e) return [];
  const t = [];
  for (const n of e) {
    const i = parseFloat(n.s);
    Number.isFinite(i) && t.push([n.lu, i]);
  }
  return t.sort((n, i) => n[0] - i[0]), t;
}
function Up(e, t) {
  const n = /* @__PURE__ */ new Set();
  for (const s of e) for (const [r] of s) n.add(r);
  if (n.size === 0)
    return [[t], ...e.map(() => [null])];
  const i = [...n].sort((s, r) => s - r), o = e.map((s) => {
    let r = -1, l = null;
    return i.map((h) => {
      for (; r + 1 < s.length && s[r + 1][0] <= h; )
        r++, l = s[r][1];
      return l;
    });
  });
  return [i, ...o];
}
const Bp = '.uplot,.uplot *,.uplot *:before,.uplot *:after{box-sizing:border-box}.uplot{font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica Neue,Arial,Noto Sans,sans-serif,"Apple Color Emoji","Segoe UI Emoji",Segoe UI Symbol,"Noto Color Emoji";line-height:1.5;width:min-content}.u-title{text-align:center;font-size:18px;font-weight:700}.u-wrap{position:relative;-webkit-user-select:none;user-select:none}.u-over,.u-under{position:absolute}.u-under{overflow:hidden}.uplot canvas{display:block;position:relative;width:100%;height:100%}.u-axis{position:absolute}.u-legend{font-size:14px;margin:auto;text-align:center}.u-inline{display:block}.u-inline *{display:inline-block}.u-inline tr{margin-right:16px}.u-legend th{font-weight:600}.u-legend th>*{vertical-align:middle;display:inline-block}.u-legend .u-marker{width:1em;height:1em;margin-right:4px;background-clip:padding-box!important}.u-inline.u-live th:after{content:":";vertical-align:middle}.u-inline:not(.u-live) .u-value{display:none}.u-series>*{padding:4px}.u-series th{cursor:pointer}.u-legend .u-off>*{opacity:.3}.u-select{background:#00000012;position:absolute;pointer-events:none}.u-cursor-x,.u-cursor-y{position:absolute;left:0;top:0;pointer-events:none;will-change:transform}.u-hz .u-cursor-x,.u-vt .u-cursor-y{height:100%;border-right:1px dashed #607D8B}.u-hz .u-cursor-y,.u-vt .u-cursor-x{width:100%;border-bottom:1px dashed #607D8B}.u-cursor-pt{position:absolute;top:0;left:0;border-radius:50%;border:0 solid;pointer-events:none;will-change:transform;background-clip:padding-box!important}.u-axis.u-off,.u-select.u-off,.u-cursor-x.u-off,.u-cursor-y.u-off,.u-cursor-pt.u-off{display:none}';
var Wp = Object.defineProperty, ps = (e, t, n, i) => {
  for (var o = void 0, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = r(t, n, o) || o);
  return o && Wp(t, n, o), o;
};
const Vp = [
  Ge,
  ts(Bp),
  Ce`
    :host {
      display: block;
      width: 100%;
      /* color-scheme: light dark inherited from tokens. */
    }
    .chart-host {
      width: 100%;
    }
    /* Collapse the host while a status (loading/error/empty) is shown
       so the user doesn't see a blank gap below the message. */
    .chart-host.idle {
      height: 0;
    }
    .status {
      text-align: center;
      padding: var(--cb-gap-lg);
      color: var(--cb-text-secondary);
      font-size: 13px;
      /* HA's reason can hold a long name (#146). */
      overflow-wrap: anywhere;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: var(--cb-gap-md);
      justify-content: center;
      font-size: 12px;
      color: var(--cb-text-secondary);
      padding-top: var(--cb-gap-sm);
    }
    /* Spaced on its words' side, in right-to-left too (#101). */
    .legend .swatch {
      display: inline-block;
      width: 12px;
      height: 12px;
      border-radius: 2px;
      vertical-align: middle;
      margin-inline-end: 4px;
    }
    /* Forced colours (a Windows contrast theme) give every swatch the
       page's colour but leave the chart's canvas alone, so the legend no
       longer said which line was which (#90). The swatches keep their
       colours there, as the lines do, each ringed in the text colour so it
       shows against the page whatever its colour. The ring is a shadow,
       which takes no room. */
    @media (forced-colors: active) {
      .legend .swatch {
        forced-color-adjust: none;
        box-shadow: 0 0 0 1px CanvasText;
      }
    }
    /* Theme uPlot grid + axes via its own CSS variables so they pick
       up HA's dark/light tokens automatically. v0.9.1: use the cb-*
       tokens (which carry light-dark fallbacks) instead of the raw
       HA variables, so a chart in a top-layer dialog still renders
       readable when HA's tokens do not propagate. */
    .u-wrap {
      --u-fg: var(--cb-text-primary);
    }
    .u-axis,
    .u-legend {
      color: var(--cb-text-secondary);
    }
    .u-grid line {
      stroke: var(--cb-track-bg);
    }
  `
], Xr = class Xr extends Te {
  constructor() {
    super(...arguments), this._loading = !0, this._error = null, this._empty = !1, this._plot = null, this._resizeObserver = null, this._unsubscribe = null;
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), this._destroyPlot(), (t = this._unsubscribe) == null || t.call(this), this._unsubscribe = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.hasUpdated && this.requestUpdate();
  }
  _observeResize() {
    if (!this._host || this._resizeObserver) return;
    const t = this.chartHeight;
    this._resizeObserver = new ResizeObserver((n) => {
      var o;
      const i = ((o = n[0]) == null ? void 0 : o.contentRect.width) ?? 0;
      this._plot && i > 0 && this._plot.setSize({ width: i, height: t });
    }), this._resizeObserver.observe(this._host);
  }
  /**
   * Resolve a CSS custom property to a literal colour string for handing to
   * uPlot. uPlot draws axes via the canvas API, which (unlike SVG/DOM) does
   * NOT parse `var(--*)` references — passing `'var(--secondary-text-color)'`
   * straight to uPlot leaves canvas text/lines at uPlot's default (~black),
   * invisible on HA's dark theme. A canvas keeps the colours it was given,
   * so the history chart reads them again at each history update, and at
   * each new `hass` while a plot is drawn, and draws its plot again if
   * they've changed (#100).
   */
  _resolveColor(t, n) {
    return getComputedStyle(this).getPropertyValue(t).trim() || n;
  }
  _destroyPlot() {
    this._plot && (this._plot.destroy(), this._plot = null), this._resizeObserver && (this._resizeObserver.disconnect(), this._resizeObserver = null);
  }
};
Xr.styles = Vp;
let An = Xr;
ps([
  W()
], An.prototype, "_loading");
ps([
  W()
], An.prototype, "_error");
ps([
  W()
], An.prototype, "_empty");
ps([
  Li(".chart-host")
], An.prototype, "_host");
var Gp = Object.defineProperty, Kp = Object.getOwnPropertyDescriptor, vt = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? Kp(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && Gp(t, n, o), o;
};
const rr = (e) => [e.heat, e.cool, e.room, e.secondaryText, e.grid, e.primaryText].join(" "), kr = 260, vh = [
  { hours: 6, label: "6 h", words: "6 hours" },
  { hours: 24, label: "24 h", words: "24 hours" },
  { hours: 168, label: "7 d", words: "7 days" }
], ar = 6, lr = 3, qp = 15e3;
let it = class extends An {
  constructor() {
    super(...arguments), this.roomEntity = "", this.lowEntity = "", this.highEntity = "", this.actionEntity = "", this.apparentEntity = "", this.humidityEntity = "", this._intervals = [], this._data = null, this._stripColors = { heating: "", cooling: "" }, this._plotColours = null, this._hours = Rp, this._switching = !1, this._overdue = !1, this._cursorIdx = null, this._hiddenLabels = /* @__PURE__ */ new Set();
  }
  get chartHeight() {
    return kr;
  }
  /** Overlay-presence getters used by `_renderPlot`, `_buildOpts`, and
   *  `render`. Single source of truth so the three branches can't
   *  silently diverge (e.g. if `apparentEntity` is renamed). */
  get _hasApparent() {
    return !!this.apparentEntity;
  }
  get _hasHumidity() {
    return !!this.humidityEntity;
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this._overdueTimer);
  }
  updated(e) {
    if (!this._unsubscribe) {
      this._subscribe();
      return;
    }
    const t = e.has("roomEntity") || e.has("lowEntity") || e.has("highEntity") || e.has("actionEntity") || e.has("apparentEntity") || e.has("humidityEntity");
    if ((t || e.has("_hours")) && (t && (this._switching = !1), this._subscribe()), e.has("hass") && this._plot && this._data && this._host) {
      const n = this._colours();
      rr(n) !== this._plotColours && (this._newPlot(this._buildOpts(this._host.clientWidth || 400, n), this._data, n), this.requestUpdate());
    }
  }
  /** A plot in place of any drawn, from `opts` built in `colours`, with
   *  no point pointed at, since a new plot's cursor is on none (#100). */
  _newPlot(e, t, n) {
    this._host && (this._destroyPlot(), this._host.innerHTML = "", this._plot = new Be(e, t, this._host), this._plotColours = rr(n), this._cursorIdx = null, this._observeResize());
  }
  /** The theme's colours for the plot, resolved: a canvas can't read CSS
   *  variables. */
  _colours() {
    return {
      heat: this._resolveColor("--cb-action-heating", "#d9603f"),
      cool: this._resolveColor("--cb-action-cooling", "#2f7fcc"),
      room: this._resolveColor("--primary-color", "#03a9f4"),
      // Axes are canvas-drawn so the `var(--*)` strings can't be passed
      // through to uPlot directly — v0.8.1 did, and rendered axis text in
      // uPlot's default black (invisible on HA's dark theme). Resolved
      // here for the axis stroke AND the humidity series stroke (both
      // intentionally share the secondary-text token).
      // `_resolveColor` uses `getComputedStyle().getPropertyValue()` which
      // returns the var's substituted string verbatim. Reading from the
      // cb-* tokens would produce the literal "light-dark(...)" text when
      // HA's tokens are unset — canvas can't parse that. Read from the
      // raw HA tokens (which resolve to plain color strings) and supply
      // a hex fallback for the unset case.
      secondaryText: this._resolveColor("--secondary-text-color", "#727272"),
      grid: this._resolveColor("--divider-color", "#e0e0e0"),
      primaryText: this._resolveColor("--primary-text-color", "#212121")
    };
  }
  _subscribe() {
    var i;
    const e = this.hass;
    if (!e || !this.roomEntity || !this.isConnected) return;
    (i = this._unsubscribe) == null || i.call(this), this._plot || (this._switching = !1), this._switching || (this._destroyPlot(), this._loading = !0), this._error = null, this._empty = !1;
    const t = [
      this.roomEntity,
      this.lowEntity,
      this.highEntity,
      this.actionEntity,
      this.apparentEntity,
      this.humidityEntity
    ].filter((o) => !!o);
    this._cursorIdx = null, clearTimeout(this._overdueTimer), this._overdue = !1, this._overdueTimer = setTimeout(() => this._overdue = !0, qp);
    const n = this._hours;
    this._unsubscribe = Mc(
      e.connection,
      (o) => Ip(e, t, n, o),
      {
        event: (o) => {
          this._renderPlot(o), this._error = null, this._loading = !1, this._switching = !1;
        },
        refused: (o) => {
          this._error = Mi("Failed to load history", o), this._loading = !1, this._empty = !1, this._data = null, this._destroyPlot();
        }
      }
    );
  }
  /** Map a legend label to its uPlot series index. Returns -1 when the
   *  label isn't currently in the chart (e.g. "Apparent" with no
   *  apparent entity wired). Indices must agree with the series order
   *  in `_buildOpts` AND the data order in `_renderPlot`'s
   *  `seriesData` — a refactor adding a new series must update all
   *  three locations. uPlot's mandatory x-axis pseudo-series sits at
   *  index 0, hence the off-by-one for Room.
   */
  _seriesIndexForLabel(e) {
    switch (e) {
      case "Room":
        return 1;
      case "Low band":
        return 2;
      case "High band":
        return 3;
      case "Apparent":
        return this._hasApparent ? 4 : -1;
      case "Humidity":
        return this._hasHumidity ? this._hasApparent ? 5 : 4 : -1;
      default:
        return -1;
    }
  }
  /** Click handler for legend toggles. Flips the label's hidden state,
   *  pokes uPlot directly via `setSeries` so the change is immediate
   *  (no waiting for the next refresh), and Lit re-renders the legend
   *  to reflect the new state.
   *
   *  The `setSeries` call is a no-op when the chart hasn't constructed
   *  uPlot yet (loading / empty state) — the next `_buildOpts` call
   *  will honour the hidden set via the `show:` field on each toggleable
   *  series, so the state stays consistent across plot re-creations.
   */
  _toggleLabel(e) {
    const t = this._seriesIndexForLabel(e);
    if (t < 0) return;
    const n = new Set(this._hiddenLabels), i = n.has(e);
    i ? n.delete(e) : n.add(e), this._hiddenLabels = n, this._plot && this._plot.setSeries(t, { show: i });
  }
  /** Keyboard equivalent of click — Enter or Space activates the toggle.
   *  Matches WAI-ARIA "button" pattern for keyboard accessibility. */
  _onLabelKeyDown(e, t) {
    (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this._toggleLabel(t));
  }
  /** Convert the action history into [{start, end, action}] intervals,
   *  filtering out idle/unknown so we only paint heating/cooling. A run of
   *  the same action reported again is one interval (#34: drawn as one).
   *  The one in force now runs on (its end Infinity): the readout's "Now"
   *  is in it, and the strip draws it to the plot's edge. */
  _actionIntervals(e) {
    var i;
    if (!e) return [];
    const t = [...e].sort((o, s) => o.lu - s.lu), n = [];
    for (let o = 0; o < t.length; o++) {
      const s = t[o].lu, r = ((i = t[o + 1]) == null ? void 0 : i.lu) ?? 1 / 0, l = t[o].s;
      if (l === "heating" || l === "cooling") {
        const h = n[n.length - 1];
        h && h.action === l && h.end === s ? h.end = r : n.push({ start: s, end: r, action: l });
      }
    }
    return n;
  }
  _renderPlot(e) {
    if (!this._host) return;
    const t = Math.floor(Date.now() / 1e3), n = oo(e[this.roomEntity]), i = oo(e[this.lowEntity]), o = oo(e[this.highEntity]), s = this._hasApparent ? oo(e[this.apparentEntity]) : [], r = this._hasHumidity ? oo(e[this.humidityEntity]) : [];
    if (this._intervals = this._actionIntervals(e[this.actionEntity]), n.length === 0 && i.length === 0 && o.length === 0 && s.length === 0 && r.length === 0 && this._intervals.length === 0) {
      this._destroyPlot(), this._data = null, this._empty = !0;
      return;
    }
    this._empty = !1;
    const l = [n, i, o];
    this._hasApparent && l.push(s), this._hasHumidity && l.push(r);
    const h = [
      ...this._intervals.flatMap((w) => [w.start, w.end]).filter((w) => Number.isFinite(w)),
      t
    ].map((w) => [w, 0]), g = Up([...l, h], t).slice(0, -1);
    this._data = g, this.requestUpdate();
    const p = this._colours(), b = this._buildOpts(this._host.clientWidth || 400, p);
    this._plot && rr(p) === this._plotColours ? (this._plot.setSize({ width: b.width, height: b.height }), this._plot.setData(g), this._plot.redraw(!1, !0)) : this._newPlot(b, g, p);
  }
  /** The plot's options, in `colours` (the theme's now, by default). */
  _buildOpts(e, t = this._colours()) {
    const {
      heat: n,
      cool: i,
      room: o,
      secondaryText: s,
      grid: r,
      primaryText: l
    } = t;
    this._stripColors = {
      heating: Jl(n, l, 0.3),
      cooling: Jl(i, l, 0.3)
    };
    const h = [
      {},
      {
        label: "Room",
        stroke: o,
        width: 2,
        spanGaps: !0,
        show: !this._hiddenLabels.has("Room")
      },
      {
        label: "Low band",
        stroke: n,
        width: 1.5,
        dash: [6, 3],
        spanGaps: !0,
        show: !this._hiddenLabels.has("Low band")
      },
      {
        label: "High band",
        stroke: i,
        width: 1.5,
        dash: [6, 3],
        spanGaps: !0,
        show: !this._hiddenLabels.has("High band")
      }
    ];
    this._hasApparent && h.push({
      label: "Apparent",
      stroke: o,
      width: 1.5,
      dash: [4, 3],
      spanGaps: !0,
      show: !this._hiddenLabels.has("Apparent")
    }), this._hasHumidity && h.push({
      label: "Humidity",
      scale: "y2",
      stroke: s,
      width: 1.2,
      spanGaps: !0,
      show: !this._hiddenLabels.has("Humidity")
    });
    const u = [
      {
        stroke: s,
        grid: { stroke: r },
        ticks: { show: !1 },
        gap: lr * 2 + ar + 2,
        size: 50 + lr * 2 + ar,
        values: (p, b) => Xp(b, (p.scales.x.max ?? 0) - (p.scales.x.min ?? 0), this.hass)
      },
      // The temperature axis's numbers as uPlot writes them, to whatever
      // step it takes (#34 review: a unit after them, rounded, got steps
      // like 0.025 wrong twice, so they're as on main).
      {
        stroke: s,
        grid: { stroke: r },
        size: Zl
      }
    ];
    this._hasHumidity && u.push({
      scale: "y2",
      side: 1,
      size: Zl,
      stroke: s,
      grid: { show: !1 },
      values: (p, b) => b.map((w) => `${w.toFixed(0)}%`)
    });
    const g = {
      x: { time: !0 }
    };
    return this._hasHumidity && (g.y2 = { auto: !1, range: [0, 100] }), {
      width: e,
      height: kr,
      pxAlign: 1,
      cursor: { drag: { x: !1, y: !1 }, points: { size: 6 } },
      legend: { show: !1 },
      scales: g,
      axes: u,
      series: h,
      hooks: {
        // Heating and cooling as a strip under the plot, clear of the
        // lines (#34): short cycles read as ticks, not stripes across it.
        draw: [
          (p) => {
            const b = p.ctx;
            if (!b) return;
            const w = Be.pxRatio || 1, $ = Math.round(p.bbox.top + p.bbox.height + lr * w), E = Math.round(ar * w), F = Qp(
              this._intervals,
              (H) => p.valToPos(H, "x", !0),
              p.bbox.left,
              p.bbox.left + p.bbox.width
            );
            b.save();
            for (const H of F)
              b.fillStyle = this._stripColors[H.action], b.fillRect(H.x, $, H.w, E);
            b.restore();
          }
        ],
        // The readout follows the pointer, or a tap (#34).
        setCursor: [
          (p) => {
            this._cursorIdx = p.cursor.idx ?? null;
          }
        ]
      }
    };
  }
  render() {
    if (!this.hass || !this.roomEntity)
      return v`<div class="status">No room temperature sensor for this zone.</div>`;
    const e = this._loading || this._error !== null || this._empty, t = Yl(this._hours), n = [
      "Room temperature",
      this._hasApparent ? ", feels like" : "",
      ", effective band edges",
      this._hasHumidity ? ", humidity" : "",
      ` and heating/cooling — last ${t}`
    ].join("");
    return v`
      <div class="ranges" role="group" aria-label="Show the last">
        ${vh.map(
      (i) => v`<button
              type="button"
              aria-label=${i.words}
              aria-pressed=${this._hours === i.hours ? "true" : "false"}
              @click=${() => this._pickRange(i.hours)}
            >
              ${i.label}
            </button>`
    )}
      </div>
      <div class="readout">${e ? A : this._readout()}</div>
      ${this._loading ? v`<div class="status">${this._waiting()}</div>` : A}
      ${this._error ? v`<div class="status">${this._error}</div>` : A}
      ${this._empty ? v`<div class="status">
            No history available yet — check back after the first hour of data.
          </div>` : A}
      <div class="chart-host ${e ? "idle" : ""}" role="img" aria-label=${n}></div>
      ${e ? A : this._renderLegend()}
    `;
  }
  /** What's said while waiting for HA's history. */
  _waiting() {
    const e = `${Yl(this._hours)} of history`;
    return this._overdue ? `Home Assistant hasn’t sent ${e} yet.` : `Loading ${e}…`;
  }
  /** Shows the last `hours` (#34): a new subscription for that window. */
  _pickRange(e) {
    e !== this._hours && (this._switching = !0, this._hours = e);
  }
  /** The readout line (#34): the time and each shown series' value at the
   *  pointer's point, or now's (the last point is now: "Now"), and heating
   *  or cooling then. */
  _readout() {
    if (this._switching) return this._waiting();
    const e = this._data, t = e == null ? void 0 : e[0];
    if (!e || !t || t.length === 0) return "";
    const n = this._cursorIdx !== null && this._cursorIdx < t.length - 1 ? this._cursorIdx : null, i = t[n ?? t.length - 1], o = (s) => {
      var h;
      if (this._hiddenLabels.has(s)) return null;
      const r = this._seriesIndexForLabel(s), l = r < 0 ? null : ((h = e[r]) == null ? void 0 : h[n ?? t.length - 1]) ?? null;
      return typeof l == "number" && Number.isFinite(l) ? l : null;
    };
    return Yp({
      when: n === null ? "Now" : Zp(i * 1e3, Date.now(), this.hass),
      room: o("Room"),
      apparent: o("Apparent"),
      low: o("Low band"),
      high: o("High band"),
      humidity: o("Humidity"),
      action: Jp(this._intervals, i)
    });
  }
  /** Custom legend with per-series toggles (v0.8.3+). Each line-series
   *  swatch is a button — click / Enter / Space flips that series'
   *  `_hiddenLabels` membership, uPlot's setSeries hides / shows the
   *  line immediately, and the toggle's visual reflects the new state.
   *  Heating / Cooling (the strip, #34) are non-interactive in v0.8.3
   *  because they live in a `draw` hook rather than as uPlot series;
   *  toggling them needs a different code path. Marked with
   *  `aria-pressed="false"` only on the toggleable items so screen
   *  readers don't announce the strip's swatches as buttons. */
  _renderLegend() {
    return v`<div class="legend">
      ${this._toggleItem(
      "Room",
      v`<span class="swatch" style="background:var(--primary-color)"></span>`
    )}
      ${this._hasApparent ? this._toggleItem(
      "Apparent",
      v`<span class="swatch dashed" style="color:var(--primary-color)"></span>`,
      "Feels like"
    ) : A}
      ${this._toggleItem(
      "Low band",
      v`<span class="swatch" style="background:var(--cb-action-heating)"></span>`
    )}
      ${this._toggleItem(
      "High band",
      v`<span class="swatch" style="background:var(--cb-action-cooling)"></span>`
    )}
      ${this._hasHumidity ? this._toggleItem(
      "Humidity",
      v`<span class="swatch" style="background:var(--cb-text-secondary)"></span>`,
      "Humidity (%, right axis)"
    ) : A}
      <span
        ><span
          class="swatch"
          style="background:${this._stripColors.heating || "var(--cb-action-heating)"}"
        ></span>
        Heating</span
      >
      <span
        ><span
          class="swatch"
          style="background:${this._stripColors.cooling || "var(--cb-action-cooling)"}"
        ></span>
        Cooling</span
      >
    </div>`;
  }
  /** Build a single clickable legend item. `label` is the canonical
   *  series label used both for display and for `_seriesIndexForLabel`
   *  / `_hiddenLabels` lookups; `displayText` lets callers override the
   *  visible string (Humidity's "(%, right axis)" suffix doesn't belong
   *  in the toggle key). */
  _toggleItem(e, t, n) {
    const i = this._hiddenLabels.has(e);
    return v`<span
      class="toggle ${i ? "hidden" : ""}"
      role="button"
      tabindex="0"
      aria-pressed=${i ? "true" : "false"}
      @click=${() => this._toggleLabel(e)}
      @keydown=${(o) => this._onLabelKeyDown(o, e)}
      >${t}${n ?? e}</span
    >`;
  }
};
it.styles = [
  ...An.styles,
  Ce`
      .chart-host {
        height: ${ts(kr)}px;
      }
      .ranges {
        display: flex;
        justify-content: flex-end;
        gap: var(--cb-gap-xs);
      }
      .ranges button {
        font: inherit;
        font-size: 12px;
        min-width: 44px;
        min-height: 44px;
        padding: 0 12px;
        border-radius: 16px;
        border: 1px solid var(--cb-track-bg);
        background: transparent;
        color: var(--cb-text-secondary);
        cursor: pointer;
      }
      .ranges button[aria-pressed='true'] {
        background: var(--cb-track-bg);
        border-color: var(--cb-text-secondary);
        color: var(--cb-text-primary);
        font-weight: 500;
      }
      .ranges button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
      /* Forced colours (a Windows contrast theme) give every range button
         the same border and background, so only the weight would mark the
         one on show, and some fonts have no weight between. The theme's
         selection colours fill it there (#73): a fill shows at any zoom,
         where a thicker border can round to the others' width, and nothing
         changes size. Left to forced colours, its words would sit on a
         plate of the page's colour, so it takes every colour itself, all
         the theme's: its focus ring Highlight, as forced colours make the
         others'. */
      @media (forced-colors: active) {
        .ranges button[aria-pressed='true'] {
          forced-color-adjust: none;
          background: Highlight;
          border-color: Highlight;
          color: HighlightText;
          outline-color: Highlight;
        }
      }
      /* Two lines' height whatever its words take, so the chart under it
         doesn't move as the pointer does (#34). */
      .readout {
        font-size: 12px;
        line-height: 1.35;
        min-height: 2.7em;
        padding: var(--cb-gap-xs) 0;
        color: var(--cb-text-primary);
        font-variant-numeric: tabular-nums;
      }
      /* "Dashed" swatch mirrors the dashed apparent stroke in the chart.
         Picks up the legend item's inline color (set to roomColor) via
         currentColor — no per-instance CSS variable plumbing needed. */
      .legend .swatch.dashed {
        background-image: repeating-linear-gradient(
          90deg,
          currentColor 0,
          currentColor 4px,
          transparent 4px,
          transparent 7px
        );
        background-color: transparent;
      }
      /* With the toggles 44px tall (#3), their own height spaces the rows;
         a gap as well would only make the legend taller. */
      .legend {
        row-gap: 0;
        align-items: center;
      }
      /* v0.8.3: clickable legend toggles. Pointer cursor signals
         interactivity; no underline on hover (the legend isn't a
         link). Hidden state dims the whole item and strikes the
         label so it's obvious which series the user has muted.
         WCAG 2.5.5: 44px tall and at least as wide (#3). */
      .legend .toggle {
        display: inline-flex;
        align-items: center;
        min-width: 44px;
        min-height: 44px;
        cursor: pointer;
        user-select: none;
        transition: opacity 120ms ease;
      }
      .legend .toggle:hover {
        opacity: 0.85;
      }
      .legend .toggle.hidden {
        opacity: 0.4;
        text-decoration: line-through;
      }
      .legend .toggle:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
        border-radius: 2px;
      }
    `
];
vt([
  M({ attribute: !1 })
], it.prototype, "hass", 2);
vt([
  M({ type: String })
], it.prototype, "roomEntity", 2);
vt([
  M({ type: String })
], it.prototype, "lowEntity", 2);
vt([
  M({ type: String })
], it.prototype, "highEntity", 2);
vt([
  M({ type: String })
], it.prototype, "actionEntity", 2);
vt([
  M({ type: String })
], it.prototype, "apparentEntity", 2);
vt([
  M({ type: String })
], it.prototype, "humidityEntity", 2);
vt([
  W()
], it.prototype, "_hours", 2);
vt([
  W()
], it.prototype, "_switching", 2);
vt([
  W()
], it.prototype, "_overdue", 2);
vt([
  W()
], it.prototype, "_cursorIdx", 2);
vt([
  W()
], it.prototype, "_hiddenLabels", 2);
it = vt([
  Ve("comfort-band-history-chart")
], it);
function Yl(e) {
  var t;
  return ((t = vh.find((n) => n.hours === e)) == null ? void 0 : t.words) ?? `${e} hours`;
}
function Yp(e) {
  const t = [e.when];
  return e.room !== null && t.push(`Room ${at(e.room)}°`), e.apparent !== null && t.push(`Feels like ${at(e.apparent)}°`), e.low !== null && e.high !== null ? t.push(`Range ${Et({ low: e.low, high: e.high })}`) : e.low !== null ? t.push(`Low ${at(e.low)}°`) : e.high !== null && t.push(`High ${at(e.high)}°`), e.humidity !== null && t.push(`Humidity ${Math.round(e.humidity)}%`), e.action && t.push(e.action === "heating" ? "Heating" : "Cooling"), t.join(" · ");
}
function Zp(e, t, n) {
  const i = $n(e, n), o = new Date(e), s = (h) => new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime(), r = Math.round((s(new Date(t)) - s(o)) / 864e5);
  if (r === 0) return i;
  const l = wh(n).format(o);
  return r >= 7 ? `${l} ${o.getDate()} ${i}` : `${l} ${i}`;
}
function Zl(e, t, n, i) {
  var r;
  const o = e.axes[n];
  if (i > 1 && o._size !== void 0) return o._size;
  let s = (((r = o.ticks) == null ? void 0 : r.size) ?? 10) + (o.gap ?? 5);
  if (t && t.length > 0 && e.ctx) {
    const l = e.ctx;
    o.font && (l.font = o.font[0]);
    const h = Math.max(...t.map((u) => l.measureText(u).width));
    s += h / (Be.pxRatio || 1);
  }
  return Math.ceil(s) + 2;
}
function wh(e) {
  var n;
  const t = (n = e == null ? void 0 : e.locale) == null ? void 0 : n.language;
  return new Intl.DateTimeFormat(t != null && t.startsWith("en") ? t : "en", { weekday: "short" });
}
function Jp(e, t) {
  var n;
  return ((n = e.find((i) => i.start <= t && t < i.end)) == null ? void 0 : n.action) ?? null;
}
function Qp(e, t, n, i) {
  const o = [];
  for (const s of e) {
    const r = Math.max(n, t(s.start)), l = Math.min(i, t(s.end));
    if (l < r || l === r && (r <= n || l >= i)) continue;
    const h = Math.round(r);
    o.push({ x: h, w: Math.max(1, Math.round(l) - h), action: s.action });
  }
  return o;
}
function Xp(e, t, n) {
  const i = wh(n), o = { format: (r) => `${i.format(r)} ${r.getDate()}` }, s = t > 36 * 3600;
  return e.map((r) => {
    const l = new Date(r * 1e3), h = $n(r * 1e3, n);
    if (l.getHours() !== 0 || l.getMinutes() !== 0) return h;
    const u = o.format(l);
    return s ? u : `${h}
${u}`;
  });
}
function Jl(e, t, n) {
  const i = Ql(e), o = Ql(t);
  if (!i || !o) return e.trim();
  const s = i.map((r, l) => Math.round(r + (o[l] - r) * n));
  return `rgb(${s[0]}, ${s[1]}, ${s[2]})`;
}
function Ql(e) {
  const t = e.trim(), n = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);
  if (n) {
    let o = n[1];
    return o.length === 3 && (o = o.replace(/(.)/g, "$1$1")), [parseInt(o.slice(0, 2), 16), parseInt(o.slice(2, 4), 16), parseInt(o.slice(4, 6), 16)];
  }
  const i = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(t);
  return i ? [Number(i[1]), Number(i[2]), Number(i[3])] : null;
}
var eg = Object.defineProperty, tg = Object.getOwnPropertyDescriptor, Jr = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? tg(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && eg(t, n, o), o;
};
let yo = class extends Te {
  render() {
    var s, r, l, h, u;
    const e = (s = this.entities) == null ? void 0 : s.roomTemperature;
    if (!e)
      return v`<div class="empty">No room temperature sensor for this zone.</div>`;
    const t = (r = this.entities) == null ? void 0 : r.apparentTemperature, n = yc(this.hass, e), i = t ?? "", o = t && n ? n : "";
    return v`
      <comfort-band-history-chart
        .hass=${this.hass}
        .roomEntity=${e}
        .lowEntity=${((l = this.entities) == null ? void 0 : l.effectiveLow) ?? ""}
        .highEntity=${((h = this.entities) == null ? void 0 : h.effectiveHigh) ?? ""}
        .actionEntity=${((u = this.entities) == null ? void 0 : u.currentAction) ?? ""}
        .apparentEntity=${i}
        .humidityEntity=${o}
      ></comfort-band-history-chart>
      ${this._renderOverlayHint(t, n)}
    `;
  }
  /** Hint banner shown when one of the optional overlays can't render.
   *  Covers both the apparent-missing and humidity-missing cases (was
   *  `_renderApparentSection` pre-v0.8.2, which chose between rendering
   *  the standalone apparent chart OR a hint; the v0.8.2 merge removed
   *  the chart branch and renamed accordingly). Priority order: apparent
   *  missing first (pre-v0.4 backend — a humidity nudge would only lead
   *  to a second upgrade hint), then humidity (set up in HA's Configure
   *  dialog for the zone). Both present → no hint. */
  _renderOverlayHint(e, t) {
    return e ? t ? A : v`<div class="hint">
        Set up a humidity sensor under Settings → Devices &amp; Services → Comfort Band → Configure
        to add humidity to the chart.
      </div>` : v`<div class="hint">
        Upgrade the <code>comfort_band</code> integration to v0.4.0 or later to overlay apparent
        temperature on the chart.
      </div>`;
  }
};
yo.styles = [
  Ge,
  Ce`
      /* Inside the Advanced tab's section, which does the padding. */
      :host {
        display: block;
      }
      .empty {
        padding: var(--cb-gap-lg);
        color: var(--cb-text-secondary);
        font-size: 13px;
        text-align: center;
      }
      /* Deliberately .hint (not .upgrade-hint like settings-tab /
         profiles-tab use): this banner covers two semantically distinct
         cases — "upgrade integration" AND "configure humidity sensor".
         The latter is a configuration nudge, not an upgrade gate, so
         the more general name is the right call. Also visually
         different: a top border separates the hint from the chart
         above it. */
      .hint {
        margin-top: var(--cb-gap-lg);
        padding: var(--cb-gap-md);
        color: var(--cb-text-secondary);
        font-size: 12px;
        text-align: center;
        border-top: 1px solid var(--divider-color, #e0e0e0);
      }
      .hint code {
        font-family: ui-monospace, SFMono-Regular, monospace;
        font-size: 11px;
      }
    `
];
Jr([
  M({ attribute: !1 })
], yo.prototype, "hass", 2);
Jr([
  M({ attribute: !1 })
], yo.prototype, "entities", 2);
yo = Jr([
  Ve("comfort-band-insights-tab")
], yo);
var ng = Object.defineProperty, ig = Object.getOwnPropertyDescriptor, So = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? ig(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && ng(t, n, o), o;
};
function og(e) {
  return e.charAt(0).toUpperCase() + e.slice(1);
}
function Xl(e, t) {
  return `${e} ${t}${e === 1 ? "" : "s"}`;
}
const cr = 10, sg = {
  too_cold: "Too cool",
  just_right: "Just right",
  too_hot: "Too warm"
}, rg = {
  wls: "Fitted",
  cached: "Earlier",
  previous: "Run before",
  rejected: "Set aside",
  none: "—"
};
let Qn = class extends Te {
  constructor() {
    super(...arguments), this.zone = "", this._feedback = { kind: "loading" }, this._fetchedFor = null;
  }
  willUpdate(e) {
    super.willUpdate(e), this.hass && this.zone && this._fetchedFor !== this.zone && (this._fetchedFor = this.zone, this._feedback = { kind: "loading" }, this._load(this.zone));
  }
  async _load(e) {
    try {
      const t = await this.hass.callWS({
        type: "comfort_band/get_feedback",
        zone: e
      });
      if (this._fetchedFor !== e) return;
      const n = Array.isArray(t == null ? void 0 : t.entries) ? t.entries : [];
      this._feedback = { kind: "ready", entries: n };
    } catch (t) {
      if (this._fetchedFor !== e) return;
      const n = typeof t == "object" && t !== null ? t.code : void 0;
      this._feedback = { kind: n === "unknown_command" ? "old" : "error" };
    }
  }
  render() {
    if (!this.hass || !this.entities) return A;
    const e = kc(this.hass, this.entities), t = Ac(this.hass, this.entities);
    return v`
      <h3>Heating and cooling</h3>
      ${this._renderDeciding(e)}
      <h3>What it has learned</h3>
      ${t === "unavailable" ? v`<div class="note">What it has learned can’t be read right now.</div>` : t ? this._renderRates(t) : v`<div class="note">
              What it has learned needs the <code>comfort_band</code> integration v0.6.0 or later,
              with its entities turned on.
            </div>`}
      <h3>Feedback</h3>
      <div role="status">${this._renderFeedback()}</div>
    `;
  }
  _row(e, t, n = "", i = "") {
    return v`<div class="row" data-diag=${i || A}>
      <div class="row-label">
        <div class="title">${e}</div>
        ${n ? v`<div class="desc">${n}</div>` : A}
      </div>
      <div class="value">${t}</div>
    </div>`;
  }
  _renderDeciding(e) {
    const t = this.entities, n = e.paused === !0 ? this._row(
      "Paused",
      "",
      "“Control this room” is off, so nothing is sent to the unit. Below is what it would do.",
      "paused"
    ) : e.paused === null ? this._row(
      "Control this room",
      "Can’t tell",
      "Whether it’s paused can’t be read.",
      "paused"
    ) : A;
    if (e.noReading)
      return v`${n}
      ${this._row(
        "On hold",
        "",
        "There’s no room reading, so nothing is decided until there is.",
        "on-hold"
      )}`;
    const i = {
      "stand-in": "While a stand-in sensor is in use.",
      peak: "While a peak is on.",
      "learning-off": "Learning is off.",
      "no-learning": "This version of the integration has no learning.",
      "not-ready": "Predictive control is on, but not ready to plan yet."
    }, o = (s) => s ? Zu[s] : "Can’t tell";
    return v`
      ${n}
      ${this._row(
      "Deciding now",
      e.controller ? $c[e.controller] : "Can’t tell",
      e.controller ? e.reason ? i[e.reason] : "" : "Some of what decides it can’t be read.",
      "controller"
    )}
      ${this._row("Its decision", o(e.decision), "", "decision")}
      ${typeof t.predictedAction == "string" ? this._row("Learning would", o(e.learning), "", "learning") : A}
      ${typeof t.mpcAction == "string" || typeof t.mpcReady == "string" ? this._row(
      "Predictive control would",
      e.predictive === "not-ready" ? "Not ready yet" : o(e.predictive),
      "",
      "predictive"
    ) : A}
    `;
  }
  _renderRates(e) {
    const t = (i) => i === null ? "—" : `${i > 0 ? "+" : i < 0 ? "−" : ""}${Math.abs(i).toFixed(2)}`, n = (i) => i.method !== "cached" && i.method !== "previous";
    return v`
      ${this._row("On its own", e.idle.value, e.idle.source, "idle")}
      ${this._row("Heating", e.heat.value, e.heat.source, "heat")}
      ${this._row("Cooling", e.cool.value, e.cool.source, "cool")}
      <details class="more">
        <summary>Details</summary>
        <div class="table-wrap" tabindex="0" role="region" aria-label="The rates in numbers">
          <table>
            <thead>
              <tr>
                <td></td>
                <th scope="col">°C an hour</th>
                <th scope="col">Readings</th>
                <th scope="col">Spread</th>
                <th scope="col">How</th>
              </tr>
            </thead>
            <tbody>
              ${e.details.map(
      (i) => v`<tr>
                    <th scope="row">${i.name}</th>
                    <td>${t(i.perHour)}</td>
                    <td>${n(i) && i.samples !== null ? i.samples : "—"}</td>
                    <td>${n(i) && i.spread !== null ? `${i.spread.toFixed(2)}°` : "—"}</td>
                    <td>${i.method ? rg[i.method] ?? i.method : "—"}</td>
                  </tr>`
    )}
            </tbody>
          </table>
        </div>
        <div class="note">
          ${e.windowMinutes !== null && e.sampleCount !== null ? `Learning keeps ${Xl(e.sampleCount, "reading")}, spanning ${Xl(Math.round(e.windowMinutes), "minute")}.` : ""}
          ${e.updated !== null ? `The newest is from ${_o(e.updated, Date.now(), this.hass)}.` : ""}
        </div>
      </details>
    `;
  }
  _renderFeedback() {
    const e = this._feedback;
    if (e.kind === "loading") return v`<div class="note">Loading…</div>`;
    if (e.kind === "old")
      return v`<div class="note">
        Feedback needs the <code>comfort_band</code> integration v0.11.0 or later.
      </div>`;
    if (e.kind === "error")
      return v`<div class="note">Feedback can’t be loaded right now.</div>`;
    if (e.entries.length === 0)
      return v`<div class="note">
        None yet. Taps on “How does it feel?” on the Now tab show here.
      </div>`;
    const t = Date.now(), n = e.entries.slice(-cr).reverse();
    return v`
      <ul>
        ${n.map((i) => this._renderEntry(i, t))}
      </ul>
      ${e.entries.length > cr ? v`<div class="note">The last ${cr} of ${e.entries.length}.</div>` : A}
    `;
  }
  _renderEntry(e, t) {
    const n = Date.parse(e.timestamp), i = Et({ low: e.low, high: e.high }), o = typeof e.room_temp == "number" ? `${at(e.room_temp)}°, range ${i}` : `no reading, range ${i}`, s = [
      e.room_source === "fallback_sensor" || e.room_source === "climate" ? "stand-in reading" : "",
      e.peak_state === "active" ? "during a peak" : e.peak_state === "preconditioning" ? "ahead of a peak" : ""
    ].filter(Boolean);
    return v`<li>
      <span class="said">${sg[e.label] ?? e.label}</span>
      <div class="detail">
        ${og(
      [Number.isFinite(n) ? _o(n, t, this.hass) : "", o, ...s].filter(Boolean).join(" · ")
    )}
      </div>
    </li>`;
  }
};
Qn.styles = [
  Ge,
  Ce`
      :host {
        display: block;
      }
      h3 {
        margin: var(--cb-gap-md) 0 0;
        font-size: 14px;
        font-weight: 500;
        color: var(--cb-text-primary);
      }
      h3:first-child {
        margin-top: 0;
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        gap: 4px var(--cb-gap-md);
        padding: var(--cb-gap-sm) 0;
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
      }
      .row-label {
        flex: 1 1 12em;
        min-width: 0;
      }
      .title {
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      .desc,
      .note {
        overflow-wrap: anywhere;
        margin-top: 4px;
        font-size: 12px;
        line-height: 1.35;
        color: var(--cb-text-secondary);
      }
      .value {
        margin-inline-start: auto;
        max-width: 100%;
        overflow-wrap: anywhere;
        font-size: 14px;
        color: var(--cb-text-primary);
        text-align: end;
      }
      details.more {
        margin-top: var(--cb-gap-sm);
      }
      details.more > summary {
        display: flex;
        align-items: center;
        min-height: 44px;
        list-style: none;
        cursor: pointer;
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      details.more > summary::-webkit-details-marker {
        display: none;
      }
      /* Spaced on its words' side, and closed, pointing towards them, in
         right-to-left too (#108). */
      details.more > summary::before {
        content: '';
        flex: none;
        width: 6px;
        height: 6px;
        margin-block: 0;
        margin-inline: 2px 8px;
        border-right: 2px solid var(--cb-text-secondary);
        border-bottom: 2px solid var(--cb-text-secondary);
        transform: rotate(-45deg);
        transition: transform 0.15s ease;
      }
      details.more:not([open]) > summary:dir(rtl)::before {
        transform: rotate(135deg);
      }
      details.more[open] > summary::before {
        transform: rotate(45deg);
      }
      details.more > summary:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      /* The raw numbers scroll sideways in their own box rather than
         widening the dialog. */
      .table-wrap {
        overflow-x: auto;
      }
      .table-wrap:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 2px;
      }
      table {
        border-collapse: collapse;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        color: var(--cb-text-primary);
      }
      th,
      td {
        padding: 4px 5px;
        text-align: end;
        white-space: nowrap;
      }
      th:first-child,
      td:first-child {
        padding-inline-start: 0;
        text-align: start;
      }
      thead th {
        font-weight: 500;
        color: var(--cb-text-secondary);
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      li {
        padding: var(--cb-gap-sm) 0;
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      li .said {
        font-weight: 500;
      }
      li .detail {
        margin-top: 2px;
        font-size: 12px;
        color: var(--cb-text-secondary);
      }
    `
];
So([
  M({ attribute: !1 })
], Qn.prototype, "hass", 2);
So([
  M({ type: String })
], Qn.prototype, "zone", 2);
So([
  M({ attribute: !1 })
], Qn.prototype, "entities", 2);
So([
  W()
], Qn.prototype, "_feedback", 2);
Qn = So([
  Ve("comfort-band-diagnostics-tab")
], Qn);
var ag = Object.defineProperty, lg = Object.getOwnPropertyDescriptor, un = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? lg(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && ag(t, n, o), o;
};
let It = class extends Te {
  constructor() {
    super(...arguments), this.min = 16, this.max = 26, this.step = 0.5, this.low = 19, this.high = 22, this.unit = "°", this._dragging = null, this._onThumbPointerDown = (e, t) => {
      e.preventDefault();
      const n = e.currentTarget;
      n.setPointerCapture(e.pointerId), this._dragging = t;
      const i = (s) => {
        this._setHandle(t, this._xToValue(s.clientX)) && this._fire("input");
      }, o = (s) => {
        n.releasePointerCapture(s.pointerId), n.removeEventListener("pointermove", i), n.removeEventListener("pointerup", o), n.removeEventListener("pointercancel", o), this._dragging = null, this._fire("change");
      };
      n.addEventListener("pointermove", i), n.addEventListener("pointerup", o), n.addEventListener("pointercancel", o);
    }, this._onTrackPointerDown = (e) => {
      if (e.target.classList.contains("thumb")) return;
      const t = this._xToValue(e.clientX), n = (this.low + this.high) / 2, i = t < n ? "low" : "high";
      this._setHandle(i, t) && this._fire("change");
    }, this._onKeyDown = (e, t) => {
      let n = 0;
      switch (e.key) {
        case "ArrowLeft":
        case "ArrowDown":
          n = -this.step;
          break;
        case "ArrowRight":
        case "ArrowUp":
          n = this.step;
          break;
        case "Home":
          e.preventDefault(), this._setHandle(t, this.min) && this._fire("change");
          return;
        case "End":
          e.preventDefault(), this._setHandle(t, this.max) && this._fire("change");
          return;
        default:
          return;
      }
      e.preventDefault();
      const i = t === "low" ? this.low : this.high;
      this._setHandle(t, i + n) && this._fire("change");
    };
  }
  _pct(e) {
    const t = this.max - this.min;
    return t <= 0 ? 0 : (e - this.min) / t * 100;
  }
  _snap(e) {
    const t = Math.round((e - this.min) / this.step) * this.step + this.min;
    return Math.max(this.min, Math.min(this.max, t));
  }
  _setHandle(e, t) {
    const n = this._snap(t);
    if (e === "low") {
      const i = Math.min(n, this.high - this.step);
      if (i === this.low) return !1;
      this.low = i;
    } else {
      const i = Math.max(n, this.low + this.step);
      if (i === this.high) return !1;
      this.high = i;
    }
    return !0;
  }
  _xToValue(e) {
    var i;
    const t = (i = this._track) == null ? void 0 : i.getBoundingClientRect();
    if (!t || t.width === 0) return this.min;
    const n = Math.max(0, Math.min(1, (e - t.left) / t.width));
    return this.min + n * (this.max - this.min);
  }
  _fire(e) {
    this.dispatchEvent(
      new CustomEvent(e, {
        detail: { low: this.low, high: this.high },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _fmt(e) {
    return `${e.toFixed(1)}${this.unit}`;
  }
  render() {
    const e = this._pct(this.low), t = this._pct(this.high);
    return v`
      <div class="track" @pointerdown=${this._onTrackPointerDown}>
        <div class="fill" style="left:${e}%; width:${t - e}%"></div>
        <div
          class="thumb ${this._dragging === "low" ? "dragging" : ""}"
          style="left:${e}%"
          tabindex="0"
          role="slider"
          aria-label="Bottom of the range"
          aria-valuemin=${this.min}
          aria-valuemax=${this.high - this.step}
          aria-valuenow=${this.low}
          aria-valuetext=${this._fmt(this.low)}
          @pointerdown=${(n) => this._onThumbPointerDown(n, "low")}
          @keydown=${(n) => this._onKeyDown(n, "low")}
        ></div>
        <div
          class="thumb ${this._dragging === "high" ? "dragging" : ""}"
          style="left:${t}%"
          tabindex="0"
          role="slider"
          aria-label="Top of the range"
          aria-valuemin=${this.low + this.step}
          aria-valuemax=${this.max}
          aria-valuenow=${this.high}
          aria-valuetext=${this._fmt(this.high)}
          @pointerdown=${(n) => this._onThumbPointerDown(n, "high")}
          @keydown=${(n) => this._onKeyDown(n, "high")}
        ></div>
      </div>
      <div class="readout" aria-hidden="true">${this._fmt(this.low)} – ${this._fmt(this.high)}</div>
    `;
  }
};
It.styles = [
  Ge,
  Ce`
      :host {
        display: block;
        padding: 16px 12px;
        --thumb-size: 20px;
      }
      .track {
        position: relative;
        height: 6px;
        background: var(--cb-track-bg);
        border-radius: 3px;
        cursor: pointer;
      }
      .fill {
        position: absolute;
        top: 0;
        height: 100%;
        background: var(--cb-accent, var(--primary-color, #03a9f4));
        opacity: 0.6;
        border-radius: 3px;
        pointer-events: none;
      }
      .thumb {
        position: absolute;
        top: 50%;
        width: var(--thumb-size);
        height: var(--thumb-size);
        margin-left: calc(var(--thumb-size) / -2);
        margin-top: calc(var(--thumb-size) / -2);
        background: var(--ha-card-background, #ffffff);
        border: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        border-radius: 50%;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
        cursor: grab;
        touch-action: none;
        transition: transform 0.1s ease;
      }
      .thumb:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 3px;
      }
      .thumb.dragging {
        cursor: grabbing;
        transform: scale(1.15);
      }
      /* The chosen band, read as one range under the middle of the track.
         Pinned to the track's ends, the two values read as the slider's
         scale; under each handle, they collide on a phone when the handles
         are close, as their width doesn't scale with the track. */
      .readout {
        margin-top: 14px;
        text-align: center;
        font-size: 14px;
        font-weight: 500;
        color: var(--cb-text-primary);
        font-variant-numeric: tabular-nums;
      }
    `
];
un([
  M({ type: Number })
], It.prototype, "min", 2);
un([
  M({ type: Number })
], It.prototype, "max", 2);
un([
  M({ type: Number })
], It.prototype, "step", 2);
un([
  M({ type: Number })
], It.prototype, "low", 2);
un([
  M({ type: Number })
], It.prototype, "high", 2);
un([
  M({ type: String })
], It.prototype, "unit", 2);
un([
  W()
], It.prototype, "_dragging", 2);
un([
  Li(".track")
], It.prototype, "_track", 2);
It = un([
  Ve("dual-handle-slider")
], It);
var cg = Object.defineProperty, hg = Object.getOwnPropertyDescriptor, ti = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? hg(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && cg(t, n, o), o;
};
const ug = 16, dg = 26, Sr = 0.5, hr = 3, fg = "Couldn’t set the range. Try again.";
let ln = class extends Te {
  constructor() {
    super(...arguments), this.zone = "", this._pendingLow = null, this._pendingHigh = null, this._heldRange = null, this._chain = Promise.resolve(), this._onInput = (e) => {
      this._pendingLow = e.detail.low, this._pendingHigh = e.detail.high;
    }, this._onChange = (e) => {
      if (this._pendingLow = null, this._pendingHigh = null, !this.hass || !this.zone) return;
      const t = this.hass, n = {
        zone: this.zone,
        low: e.detail.low,
        high: e.detail.high,
        hours: hr
      };
      this._chain = this._chain.then(() => fr(t, n)).catch(() => {
        var i;
        return (i = this.announce) == null ? void 0 : i.call(this, fg);
      });
    };
  }
  render() {
    if (!this.hass || !this.entities) return A;
    const e = Ri(this.hass, this.entities), t = ec(this.hass, this.entities.manualLow), n = ec(this.hass, this.entities.manualHigh), i = pg(e.band.low, e.band.high, t, n), o = this._pendingLow ?? i.low, s = this._pendingHigh ?? i.high, r = this._pendingLow !== null && this._heldRange ? this._heldRange : {
      min: Math.min(ug, Math.floor(i.low)),
      max: Math.max(dg, Math.ceil(i.high))
    };
    this._heldRange = r;
    const l = e.scheduled === !1 ? "Sets this room’s range until you change it." : e.scheduled === !0 ? `Sets this room’s range for ${hr} hours, then the schedule takes over again.` : `Sets this room’s range for ${hr} hours.`;
    return v`
      <div role="group" aria-labelledby="exact-range-title" aria-describedby="exact-range-desc">
        <div class="title" id="exact-range-title">Set an exact range</div>
        <div class="desc" id="exact-range-desc">${l}</div>
        <dual-handle-slider
          .min=${r.min}
          .max=${r.max}
          .step=${Sr}
          .low=${o}
          .high=${s}
          @input=${this._onInput}
          @change=${this._onChange}
        ></dual-handle-slider>
      </div>
    `;
  }
};
ln.styles = [
  Ge,
  Ce`
      :host {
        display: block;
        padding: var(--cb-gap-sm) 0;
      }
      .title {
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      .desc {
        margin: 4px 0 var(--cb-gap-sm);
        font-size: 12px;
        color: var(--cb-text-secondary);
        line-height: 1.35;
      }
    `
];
ti([
  M({ attribute: !1 })
], ln.prototype, "hass", 2);
ti([
  M({ type: String })
], ln.prototype, "zone", 2);
ti([
  M({ attribute: !1 })
], ln.prototype, "entities", 2);
ti([
  M({ attribute: !1 })
], ln.prototype, "announce", 2);
ti([
  W()
], ln.prototype, "_pendingLow", 2);
ti([
  W()
], ln.prototype, "_pendingHigh", 2);
ln = ti([
  Ve("comfort-band-exact-range")
], ln);
function ec(e, t) {
  const n = t !== null ? e.states[t] : void 0;
  if (!n) return NaN;
  const i = parseFloat(n.state);
  return Number.isFinite(i) ? i : NaN;
}
function pg(e, t, n, i) {
  let o = 19, s = 22;
  return Number.isFinite(e) && Number.isFinite(t) ? (o = e, s = t) : Number.isFinite(n) && Number.isFinite(i) && (o = n, s = i), o = Math.round(o * 10) / 10, s = Math.round(s * 10) / 10, s - o < Sr && (s = o + Sr), { low: o, high: s };
}
var gg = Object.defineProperty, mg = Object.getOwnPropertyDescriptor, ni = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? mg(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && gg(t, n, o), o;
};
let cn = class extends Te {
  constructor() {
    super(...arguments), this.zone = "", this._historyOpen = !1, this._diagnosticsOpen = !1;
  }
  _state(e) {
    var t, n;
    return e !== null ? (n = (t = this.hass) == null ? void 0 : t.states[e]) == null ? void 0 : n.state : void 0;
  }
  _comfortSummary() {
    var t;
    const e = this._state(((t = this.entities) == null ? void 0 : t.useApparentTemperature) ?? null);
    return e === "on" ? "“Feels like” on" : e === "off" ? "“Feels like” off" : "";
  }
  _automationSummary() {
    var n, i;
    const e = this._state(((n = this.entities) == null ? void 0 : n.enabled) ?? null), t = this._state(((i = this.entities) == null ? void 0 : i.learningEnabled) ?? null);
    return [
      e === "on" ? "Controlling" : e === "off" ? "Paused" : "",
      t === "on" ? "learning on" : t === "off" ? "learning off" : ""
    ].filter(Boolean).join(" · ").replace(/^l/, "L");
  }
  /** "Fan control on", "Peak saving off": a section led by one switch. */
  _switchSummary(e, t) {
    var i;
    const n = this._state(((i = this.entities) == null ? void 0 : i[e]) ?? null);
    return n === "on" ? `${t} on` : n === "off" ? `${t} off` : "";
  }
  _schedulesSummary() {
    if (!this.hass) return "";
    const e = ss(this.hass), t = e !== null ? this.hass.states[e] : void 0;
    if (!Pr(t))
      return Yo(this.hass) ? "Not available right now" : "No profiles set up";
    const n = t.state;
    return !n || n === "unknown" ? "" : `Profile: ${n}`;
  }
  _section(e, t, n, i, o) {
    return v`
      <details
        data-section=${e}
        @toggle=${o ? (s) => o(s.target.open) : A}
      >
        <summary>
          <span class="label">
            <span class="name">${t}</span>
            ${n ? v`<span class="summary">${n}</span>` : A}
          </span>
        </summary>
        <div class="content">${i}</div>
      </details>
    `;
  }
  render() {
    return !this.hass || !this.entities ? A : v`
      ${this._section(
      "comfort",
      "Comfort",
      this._comfortSummary(),
      v`<comfort-band-settings-tab
            section="comfort"
            .hass=${this.hass}
            .entities=${this.entities}
          ></comfort-band-settings-tab>
          <comfort-band-exact-range
            .hass=${this.hass}
            .zone=${this.zone}
            .entities=${this.entities}
            .announce=${this.announce}
          ></comfort-band-exact-range>`
    )}
      ${this._section(
      "automation",
      "Automation",
      this._automationSummary(),
      v`<comfort-band-settings-tab
          section="automation"
          .hass=${this.hass}
          .entities=${this.entities}
        ></comfort-band-settings-tab>`
    )}
      ${this._section(
      "fan",
      "Fan",
      this._switchSummary("fanControlEnabled", "Fan control"),
      v`<comfort-band-settings-tab
          section="fan"
          .hass=${this.hass}
          .entities=${this.entities}
        ></comfort-band-settings-tab>`
    )}
      ${this._section(
      "peak",
      "Peak saving",
      this._switchSummary("peakSavingEnabled", "Peak saving"),
      v`<comfort-band-settings-tab
          section="peak"
          .hass=${this.hass}
          .entities=${this.entities}
        ></comfort-band-settings-tab>`
    )}
      ${this._section(
      "schedules",
      "Schedules",
      this._schedulesSummary(),
      v`<comfort-band-settings-tab
            section="schedules"
            .hass=${this.hass}
            .entities=${this.entities}
          ></comfort-band-settings-tab>
          <h3 class="subhead">Profiles</h3>
          <comfort-band-profiles-tab
            .hass=${this.hass}
            .announce=${this.announce}
          ></comfort-band-profiles-tab>`
    )}
      ${this._section(
      "diagnostics",
      "Diagnostics",
      ed(kc(this.hass, this.entities)),
      this._diagnosticsOpen ? v`<comfort-band-diagnostics-tab
              .hass=${this.hass}
              .zone=${this.zone}
              .entities=${this.entities}
            ></comfort-band-diagnostics-tab>` : A,
      (e) => this._diagnosticsOpen = e
    )}
      ${this._section(
      "history",
      "History",
      // Not a range: the chart offers 6 h, 24 h and 7 d (#34).
      "6 hours to 7 days",
      this._historyOpen ? v`<comfort-band-insights-tab
              .hass=${this.hass}
              .entities=${this.entities}
            ></comfort-band-insights-tab>` : A,
      (e) => this._historyOpen = e
    )}
    `;
  }
};
cn.styles = [
  Ge,
  Ce`
      :host {
        display: block;
        padding: var(--cb-gap-sm) var(--cb-gap-md) var(--cb-gap-md);
      }
      details {
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
      }
      /* "Profiles", under Schedules after "Follows". */
      .subhead {
        margin: var(--cb-gap-md) 0 0;
        font-size: 14px;
        font-weight: 500;
        color: var(--cb-text-primary);
      }
      details:last-of-type {
        border-bottom: none;
      }
      summary {
        display: flex;
        align-items: center;
        padding: 10px 0;
        /* WCAG 2.5.5: 44px touch target. */
        min-height: 44px;
        box-sizing: border-box;
        cursor: pointer;
      }
      /* A flex summary loses the browser's own marker, so draw one: a chevron
         that turns down when the section is open. In right-to-left it's
         spaced on its words' side and, closed, points towards them (#108). */
      summary {
        list-style: none;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      summary::before {
        content: '';
        align-self: center;
        flex: none;
        width: 6px;
        height: 6px;
        margin-block: 0;
        margin-inline: 2px 6px;
        border-right: 2px solid var(--cb-text-secondary);
        border-bottom: 2px solid var(--cb-text-secondary);
        transform: rotate(-45deg);
        transition: transform 0.15s ease;
      }
      details:not([open]) > summary:dir(rtl)::before {
        transform: rotate(135deg);
      }
      details[open] > summary::before {
        transform: rotate(45deg);
      }
      summary:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 1px;
      }
      /* The name and summary wrap together, beside the chevron. */
      .label {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 var(--cb-gap-sm);
        min-width: 0;
      }
      .name {
        font-size: 15px;
        font-weight: 500;
        color: var(--cb-text-primary);
      }
      .summary {
        min-width: 0;
        overflow-wrap: anywhere;
        font-size: 13px;
        color: var(--cb-text-secondary);
      }
      .content {
        padding-bottom: var(--cb-gap-md);
      }
    `
];
ni([
  M({ attribute: !1 })
], cn.prototype, "hass", 2);
ni([
  M({ type: String })
], cn.prototype, "zone", 2);
ni([
  M({ attribute: !1 })
], cn.prototype, "entities", 2);
ni([
  M({ attribute: !1 })
], cn.prototype, "announce", 2);
ni([
  W()
], cn.prototype, "_historyOpen", 2);
ni([
  W()
], cn.prototype, "_diagnosticsOpen", 2);
cn = ni([
  Ve("comfort-band-advanced-tab")
], cn);
var bg = Object.defineProperty, _g = Object.getOwnPropertyDescriptor, dn = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? _g(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && bg(t, n, o), o;
};
const Un = [
  { id: "now", label: "Now" },
  { id: "schedule", label: "Schedule" },
  { id: "advanced", label: "Advanced" }
], vg = 1e3, tc = ["mousedown", "mouseup", "click"];
function wg(e) {
  const t = (o) => {
    o.composedPath().includes(e) || (o.preventDefault(), o.stopImmediatePropagation()), o.type === "click" && n();
  }, n = () => {
    clearTimeout(i);
    for (const o of tc) window.removeEventListener(o, t, !0);
    window.removeEventListener("pointerdown", n, !0);
  };
  for (const o of tc) window.addEventListener(o, t, !0);
  window.addEventListener("pointerdown", n, !0);
  const i = setTimeout(n, vg);
}
let jt = class extends Te {
  constructor() {
    super(...arguments), this.zone = "", this.zoneName = "", this._activeTab = "now", this._isOpen = !1, this._refusal = null, this._refusals = 0, this._announce = (e) => {
      !this._isOpen || !this.isConnected || (this._refusal = { words: e, n: ++this._refusals });
    }, this._quiet = () => {
      this._refusal = null;
    }, this._quietOnPress = { handleEvent: this._quiet, capture: !0 }, this._onTouchStart = {
      handleEvent: (e) => {
        var n;
        const t = e.currentTarget;
        (n = e.composedPath()[0]) == null || n.addEventListener(
          "touchend",
          (i) => {
            i.cancelable && (t.open ? wg(t) : i.preventDefault());
          },
          { once: !0 }
        );
      },
      capture: !0,
      passive: !0
    }, this._onClose = () => {
      this._isOpen = !1, this._refusal = null, this.dispatchEvent(
        new CustomEvent("comfort-band-modal-close", { bubbles: !0, composed: !0 })
      );
    }, this._onSelectTab = (e) => {
      this._activeTab = e;
    }, this._onTablistKeydown = (e) => {
      const t = Un.findIndex((s) => s.id === this._activeTab);
      if (t < 0) return;
      const n = getComputedStyle(e.currentTarget).direction === "rtl";
      let i;
      switch (e.key) {
        case (n ? "ArrowRight" : "ArrowLeft"):
          i = (t - 1 + Un.length) % Un.length;
          break;
        case (n ? "ArrowLeft" : "ArrowRight"):
          i = (t + 1) % Un.length;
          break;
        case "Home":
          i = 0;
          break;
        case "End":
          i = Un.length - 1;
          break;
        default:
          return;
      }
      e.preventDefault();
      const o = Un[i].id;
      this._activeTab = o, this.updateComplete.then(() => {
        const s = this.renderRoot.querySelector(`#cb-tab-${o}`);
        s == null || s.focus();
      });
    }, this._onTablistFocusin = (e) => {
      const t = e.target;
      if (!e.relatedTarget || !t.matches(":focus-visible")) return;
      const n = e.currentTarget, i = n.getBoundingClientRect();
      if (Math.abs(i.width - parseFloat(getComputedStyle(n).width)) > 0.01) return;
      const { left: o, right: s } = t.getBoundingClientRect();
      o < i.left ? n.scrollLeft -= Math.ceil(i.left - o) : s > i.right && (n.scrollLeft += Math.ceil(s - i.right));
    };
  }
  /** Opens on Now, whichever tab it was left on: the family's tap shouldn't
   *  land on Advanced because someone set the house up last. */
  open() {
    this._activeTab = "now", this._isOpen = !0, this.updateComplete.then(() => {
      var e;
      return (e = this._dialog) == null ? void 0 : e.showModal();
    });
  }
  close() {
    var e;
    (e = this._dialog) == null || e.close();
  }
  selectTab(e) {
    this._activeTab = e;
  }
  /**
   * Leaving the page, the dialog is closed (#75). A modal dialog taken off
   * the page stays open but stops being modal: put back (HA's masonry view
   * re-columning as a phone turns), it would sit in what holds the card,
   * sized from it, with no backdrop and no Esc, where the next card or a
   * floorplan's edge can cover it; hidden (a visibility condition, another
   * view), it would come back that way whenever the card does. Closed, it
   * never comes back by itself: the room's tile opens it again.
   */
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), this._refusal = null, (e = this._dialog) != null && e.open && this._dialog.close();
  }
  render() {
    if (!this._isOpen) return A;
    const e = this.zoneName || this.zone || "Comfort Band";
    return v`
      <dialog
        @close=${this._onClose}
        @pointerdown=${this._quietOnPress}
        @keydown=${this._quietOnPress}
        @touchstart=${this._onTouchStart}
      >
        <div class="frame">
          <header>
            <h2>${e}</h2>
            <button class="close" @click=${this.close} aria-label="Close">×</button>
          </header>
          <nav role="tablist" @keydown=${this._onTablistKeydown} @focusin=${this._onTablistFocusin}>
            ${Un.map(
      (t) => v`
                <button
                  id="cb-tab-${t.id}"
                  role="tab"
                  aria-selected=${this._activeTab === t.id}
                  aria-controls="cb-panel"
                  tabindex=${this._activeTab === t.id ? 0 : -1}
                  @click=${() => this._onSelectTab(t.id)}
                >
                  ${t.label}
                </button>
              `
    )}
          </nav>
          <div
            id="cb-panel"
            class="panel"
            role="tabpanel"
            aria-labelledby="cb-tab-${this._activeTab}"
          >
            ${this._renderTab()}
          </div>
        </div>
        <div class="refusal" role="alert">
          ${this._refusal ? _c(this._refusal.n, v`<span>${this._refusal.words}</span>`) : A}
        </div>
      </dialog>
    `;
  }
  _renderTab() {
    switch (this._activeTab) {
      case "now":
        return v`<comfort-band-now-tab
          .hass=${this.hass}
          .zone=${this.zone}
          .entities=${this.entities}
          .announce=${this._announce}
        ></comfort-band-now-tab>`;
      case "schedule":
        return v`<comfort-band-schedule-tab
          .hass=${this.hass}
          .zone=${this.zone}
          .entities=${this.entities}
        ></comfort-band-schedule-tab>`;
      case "advanced":
        return v`<comfort-band-advanced-tab
          .hass=${this.hass}
          .zone=${this.zone}
          .entities=${this.entities}
          .announce=${this._announce}
        ></comfort-band-advanced-tab>`;
    }
  }
};
jt.styles = [
  Ge,
  Ce`
      :host {
        --cb-modal-max-width: 480px;
      }
      dialog {
        width: min(90vw, var(--cb-modal-max-width));
        max-height: min(90vh, 720px);
        /* Anchored to the top rather than centred. A modal <dialog> is centred
           on its own height by default, and every tab is a different height,
           so switching tabs moved the whole dialog -- tab bar included -- out
           from under the finger that had just tapped it. With the top fixed,
           only the bottom edge moves. */
        margin-block: max(16px, 5vh) auto;
        padding: 0;
        border: none;
        border-radius: var(--cb-radius-card);
        /* Use --card-background-color (general HA surface), NOT
           --ha-card-background, so the dialog stays readable when the
           parent card has a transparent-bg theme override (e.g. a
           picture-elements floorplan overlay). */
        background: var(--card-background-color, var(--primary-background-color, #ffffff));
        color: var(--cb-text-primary);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
        overflow: hidden;
      }
      dialog::backdrop {
        background: rgba(0, 0, 0, 0.4);
      }
      .frame {
        display: flex;
        flex-direction: column;
        max-height: inherit;
      }
      header {
        /* Header and tab bar keep their height; only the panel scrolls. As
           flex items they would otherwise shrink when a tall panel hits the
           dialog's max-height, and the nav's overflow-x then clipped the tab
           labels in half. */
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: var(--cb-gap-md);
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
      }
      header h2 {
        margin: 0;
        font-size: 16px;
        font-weight: 500;
        color: var(--cb-text-primary);
      }
      /* WCAG 2.5.5: 44px each way (#3). The margins take the extra out of
         the header's padding, so the header is no taller and the ✕ sits
         where it did, at the line's end in either direction. */
      .close {
        font: inherit;
        font-size: 22px;
        line-height: 1;
        background: transparent;
        border: none;
        color: var(--cb-text-secondary);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 44px;
        min-height: 44px;
        margin-block: -7px;
        margin-inline-end: -7px;
        padding: 0;
      }
      nav {
        flex-shrink: 0;
        display: flex;
        gap: 0;
        border-bottom: 1px solid var(--divider-color, #e0e0e0);
        overflow-x: auto;
      }
      /* WCAG 2.5.5: 44px tall (#3). */
      nav button {
        font: inherit;
        font-size: 13px;
        min-height: 44px;
        padding: 10px 14px;
        background: transparent;
        border: none;
        border-bottom: 2px solid transparent;
        color: var(--cb-text-secondary);
        cursor: pointer;
        white-space: nowrap;
      }
      nav button[aria-selected='true'] {
        color: var(--cb-accent, var(--primary-color, #03a9f4));
        border-bottom-color: var(--cb-accent, var(--primary-color, #03a9f4));
      }
      /* Keyboard focus: the card's own ring, in the accent colour as on its
         tiles and slider, drawn inside the tab. Safari draws its ring
         outside, and the tab bar, which scrolls, cut it off at the top and
         bottom and at its ends (#118). Every browser gets this one. */
      nav button:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: -4px;
      }
      /* Forced colours (a Windows contrast theme) give every tab the text
         colour, words and underline, so the tab on show looked like the
         others. There the theme's selection colours fill it, as the History
         chart's range on show (#73) and the Now tab's length (#89). Opted
         out, every colour is its own, or its words would sit on a plate of
         the page's colour. The keys take focus to the tab on show, so its
         ring goes inside, in the words' colour: one in the fill's colour
         wouldn't show on it, and the tab bar's edges would cut off one
         outside (#87). */
      @media (forced-colors: active) {
        nav button[aria-selected='true'] {
          forced-color-adjust: none;
          background: Highlight;
          border-bottom-color: Highlight;
          color: HighlightText;
        }
        nav button[aria-selected='true']:focus-visible {
          outline: 2px solid HighlightText;
          outline-offset: -4px;
        }
      }
      .panel {
        overflow-y: auto;
        flex: 1;
      }
      /* Heard, not seen: nothing on screen changes or moves (#53). */
      .refusal {
        position: absolute;
        top: 0;
        left: 0;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .placeholder {
        padding: var(--cb-gap-lg);
        color: var(--cb-text-secondary);
        font-size: 13px;
        text-align: center;
      }
      /* A phone (#3): full screen, where HA's own dialogs are (450 px wide
         or 500 px tall, or less). A floating dialog left 19 px of dashboard down
         each side of a 320 px phone. The padding keeps the header and the
         panel's end clear of a notch or the home indicator. */
      @media (max-width: 450px), (max-height: 500px) {
        dialog {
          box-sizing: border-box;
          width: 100%;
          max-width: none;
          height: 100%;
          max-height: none;
          margin: 0;
          border-radius: 0;
          box-shadow: none;
          padding: env(safe-area-inset-top, 0) env(safe-area-inset-right, 0)
            env(safe-area-inset-bottom, 0) env(safe-area-inset-left, 0);
        }
        .frame {
          height: 100%;
        }
      }
    `
];
dn([
  M({ attribute: !1 })
], jt.prototype, "hass", 2);
dn([
  M({ type: String })
], jt.prototype, "zone", 2);
dn([
  M({ type: String })
], jt.prototype, "zoneName", 2);
dn([
  M({ attribute: !1 })
], jt.prototype, "entities", 2);
dn([
  W()
], jt.prototype, "_activeTab", 2);
dn([
  W()
], jt.prototype, "_isOpen", 2);
dn([
  W()
], jt.prototype, "_refusal", 2);
dn([
  Li("dialog")
], jt.prototype, "_dialog", 2);
jt = dn([
  Ve("comfort-band-modal")
], jt);
var yg = Object.defineProperty, xg = Object.getOwnPropertyDescriptor, Qr = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? xg(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && yg(t, n, o), o;
};
let xo = class extends Te {
  constructor() {
    super(...arguments), this.config = {
      type: "custom:comfort-band-card",
      zone: ""
    }, this._onZoneChange = (e) => {
      const t = e.target.value;
      this._fireConfig({ ...this.config, zone: t });
    }, this._onNameChange = (e) => {
      const t = e.target, n = t.value.trim();
      t.value = n;
      const i = { ...this.config };
      n ? i.name = n : delete i.name, this._fireConfig(i);
    }, this._onCompactChange = (e) => {
      const t = e.target.checked, n = { ...this.config };
      t ? n.compact = !0 : delete n.compact, this._fireConfig(n);
    }, this._onVariantChange = (e) => {
      const t = e.target.value, n = { ...this.config };
      t === "mini" ? n.variant = "mini" : delete n.variant, this._fireConfig(n);
    };
  }
  setConfig(e) {
    this.config = {
      type: e.type ?? "custom:comfort-band-card",
      zone: e.zone ?? "",
      ...e.name != null ? { name: e.name } : {},
      ...e.compact !== void 0 ? { compact: e.compact } : {},
      ...e.variant !== void 0 ? { variant: e.variant } : {}
    };
  }
  _availableZones() {
    if (!this.hass) return [];
    const e = [];
    for (const t of Object.values(this.hass.devices))
      for (const [n, i] of t.identifiers)
        n === "comfort_band" && i.startsWith("zone:") && e.push(i.slice(5));
    return e.sort();
  }
  /** The name the card shows when `name` is unset, used as the placeholder. */
  _defaultName() {
    if (!this.hass || !this.config.zone) return "";
    const e = wc(this.hass, this.config.zone);
    return zr(this.hass, { zone: this.config.zone }, e);
  }
  _fireConfig(e) {
    this.config = e, this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    const e = this._availableZones();
    if (e.length === 0)
      return v`<div class="empty">
        No Comfort Band zones found. Add one via Settings → Devices & Services first.
      </div>`;
    const t = this.config.variant === "mini" ? "mini" : "tile";
    return v`
      <label>
        Zone
        <select @change=${this._onZoneChange} .value=${this.config.zone || ""}>
          ${this.config.zone === "" ? v`<option value="" disabled selected>Select a zone…</option>` : null}
          ${e.map(
      (n) => v` <option value=${n} ?selected=${n === this.config.zone}>${n}</option> `
    )}
        </select>
      </label>
      <label>
        Name (optional)
        <input
          type="text"
          .value=${this.config.name ?? ""}
          placeholder=${this._defaultName()}
          @change=${this._onNameChange}
        />
      </label>
      <label>
        Variant
        <select @change=${this._onVariantChange} .value=${t}>
          <option value="tile" ?selected=${t === "tile"}>Tile (default)</option>
          <option value="mini" ?selected=${t === "mini"}>
            Mini (small chip, for floorplans)
          </option>
        </select>
      </label>
      <label class="checkbox-row">
        <input
          type="checkbox"
          .checked=${this.config.compact === !0}
          @change=${this._onCompactChange}
        />
        Compact mode (tile only, no expand on tap)
      </label>
    `;
  }
};
xo.styles = [
  Ge,
  Ce`
      :host {
        display: block;
        padding: var(--cb-gap-md);
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-bottom: var(--cb-gap-md);
        font-size: 12px;
        color: var(--cb-text-secondary);
      }
      select,
      input[type='text'],
      input[type='checkbox'] {
        font: inherit;
      }
      input[type='text'] {
        font-size: 14px;
        padding: 8px;
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: 6px;
        color: var(--cb-text-primary);
        background-color: var(
          --mdc-text-field-fill-color,
          var(--secondary-background-color, var(--card-background-color, #ffffff))
        );
      }
      input[type='text']:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 1px;
      }
      /* Native <select> picks up OS chrome in many browsers, which
         bypasses theme variables. appearance:none strips the chrome
         so the theme-aware bg/text colors actually take. */
      select {
        font-size: 14px;
        padding: 8px 32px 8px 8px;
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: 6px;
        color: var(--cb-text-primary);
        background-color: var(
          --mdc-text-field-fill-color,
          var(--secondary-background-color, var(--card-background-color, #ffffff))
        );
        appearance: none;
        -webkit-appearance: none;
        background-image:
          linear-gradient(45deg, transparent 50%, currentColor 50%),
          linear-gradient(135deg, currentColor 50%, transparent 50%);
        background-position:
          calc(100% - 18px) 50%,
          calc(100% - 12px) 50%;
        background-size:
          6px 6px,
          6px 6px;
        background-repeat: no-repeat;
        cursor: pointer;
        width: 100%;
      }
      /* In right-to-left the arrow and the room for it move to the end
         together (#109). One rule for both: a browser without :dir() drops
         it whole and keeps them together on the right, as before. */
      select:dir(rtl) {
        padding: 8px 8px 8px 32px;
        background-position:
          12px 50%,
          18px 50%;
      }
      select:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 1px;
      }
      /* Forced colours (a Windows contrast theme) drop the arrow's
         gradients in Chromium, so nothing marked a select as a drop-down
         (#112). There the browser's look is turned back on, so it draws
         its own arrow, in the theme's colours; the border, padding and
         focus ring stay the card's. */
      @media (forced-colors: active) {
        select {
          -webkit-appearance: auto;
          appearance: auto;
          background-image: none;
        }
      }
      /* Browsers vary in how much they let us style options, but set
         theme-aware defaults so most cases are readable in dark mode. */
      option {
        background-color: var(--card-background-color, #ffffff);
        color: var(--cb-text-primary);
      }
      .checkbox-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      .empty {
        color: var(--cb-text-secondary);
        font-size: 13px;
      }
    `
];
Qr([
  M({ attribute: !1 })
], xo.prototype, "hass", 2);
Qr([
  M({ attribute: !1 })
], xo.prototype, "config", 2);
xo = Qr([
  Ve("comfort-band-card-editor")
], xo);
var $g = Object.defineProperty, kg = Object.getOwnPropertyDescriptor, gs = (e, t, n, i) => {
  for (var o = i > 1 ? void 0 : i ? kg(t, n) : t, s = e.length - 1, r; s >= 0; s--)
    (r = e[s]) && (o = (i ? r(t, n, o) : r(o)) || o);
  return i && o && $g(t, n, o), o;
};
let Fi = class extends Te {
  constructor() {
    super(...arguments), this._onTileTap = () => {
      var e;
      (e = this._modal) == null || e.open();
    }, this._drawn = new ResizeObserver(() => {
      var e;
      this.getClientRects().length === 0 && ((e = this._modal) == null || e.close());
    });
  }
  setConfig(e) {
    if (!(e != null && e.zone))
      throw new Error("comfort-band-card: `zone` is required");
    const t = e.name;
    if (typeof t == "number") e = { ...e, name: String(t) };
    else if (t != null && typeof t != "string")
      throw new Error("comfort-band-card: `name` must be text");
    this._config = e;
  }
  /** HA's panel/grid uses this to size the card. ~1 row per ~50 px of content. */
  getCardSize() {
    var e;
    return ((e = this._config) == null ? void 0 : e.variant) === "mini" ? 1 : 2;
  }
  /** HA dashboard editor: tells HA which custom element to render as the
   *  visual config UI. Returning the element directly (not a string) is
   *  the modern API. */
  static getConfigElement() {
    return document.createElement("comfort-band-card-editor");
  }
  /** Default config seed when the user adds the card via "Add card" in the
   *  dashboard editor. Picks the first registered Comfort Band zone, if any. */
  static getStubConfig(e) {
    let t = "";
    if (e)
      for (const n of Object.values(e.devices)) {
        for (const [i, o] of n.identifiers)
          if (i === "comfort_band" && o.startsWith("zone:")) {
            t = o.slice(5);
            break;
          }
        if (t) break;
      }
    return { type: "custom:comfort-band-card", zone: t };
  }
  render() {
    if (!this._config || !this.hass) return v``;
    const e = this._config.zone, t = wc(this.hass, e);
    if (t.deviceId === null)
      return v`<div class="placeholder">
        Comfort Band zone <code>${e}</code> not found. Add it via Settings → Devices &
        Services.
      </div>`;
    const n = this._config.compact === !0, i = this._config.variant === "mini" ? "mini" : "tile", o = this._buildView(this.hass, t);
    return v`
      <comfort-band-tile
        zoneName=${o.zoneName}
        .temperature=${o.temperature}
        .feelsLike=${o.feelsLike}
        .low=${o.low}
        .high=${o.high}
        .action=${o.action}
        .statusKind=${o.statusKind}
        .statusText=${o.statusText}
        .badges=${o.badges}
        .noExpand=${n}
        .variant=${i}
        @comfort-band-tile-tap=${this._onTileTap}
      ></comfort-band-tile>
      ${n ? null : v`<comfort-band-modal
            .hass=${this.hass}
            zone=${e}
            zoneName=${o.zoneName}
            .entities=${t}
          ></comfort-band-modal>`}
    `;
  }
  connectedCallback() {
    super.connectedCallback(), this._drawn.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._drawn.disconnect();
  }
  _buildView(e, t) {
    const n = Ri(e, t), i = uc({
      ...n,
      peak: $o(e, t),
      peakComing: Cc(e, t),
      doing: null,
      now: Date.now(),
      formatTime: (o) => $n(o, e)
    });
    return {
      zoneName: zr(e, this._config, t),
      temperature: n.temperature,
      feelsLike: n.feelsLike,
      low: n.band.low,
      high: n.band.high,
      action: Mr(n) ? n.action : "unknown",
      statusKind: i.kind,
      statusText: i.text,
      badges: Eu(n)
    };
  }
};
Fi.styles = [
  Ge,
  Ce`
      :host {
        display: block;
      }
      .placeholder {
        padding: var(--cb-gap-md);
        border-radius: var(--cb-radius-card);
        background: var(--ha-card-background, var(--card-background-color, #fff));
        color: var(--cb-text-secondary);
        font-family: var(--paper-font-body1_-_font-family, sans-serif);
        font-size: 13px;
      }
    `
];
gs([
  M({ attribute: !1 })
], Fi.prototype, "hass", 2);
gs([
  W()
], Fi.prototype, "_config", 2);
gs([
  Li("comfort-band-modal")
], Fi.prototype, "_modal", 2);
Fi = gs([
  Ve("comfort-band-card")
], Fi);
(window.customCards ??= []).push({
  type: "comfort-band-card",
  name: "Comfort Band",
  description: "Schedule editor and live status for a Comfort Band zone.",
  preview: !1
});
console.info(
  "%c COMFORT-BAND-CARD %c v0.22.35 ",
  "color:white;background:#2196F3;padding:2px 4px;border-radius:3px",
  "color:#000;background:#fff;padding:2px 4px;border-radius:3px"
);
