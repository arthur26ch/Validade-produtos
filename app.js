import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  writeBatch,
  deleteDoc,
  setDoc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
// Configuração do projeto Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAz4we-9bcJHYoAY9JsGykMbypSeYoMLbc",
  authDomain: "validadeprodutos.firebaseapp.com",
  projectId: "validadeprodutos",
  appId: "1:211029702527:web:d88ff87411ad1220718c4a",
};

const $ = (s) => document.querySelector(s),
  T = { A: "Temperatura ambiente", R: "Refrigerado", C: "Congelado" },
  K = "validade-v1";
const base = () =>
  [
    ["Palha Tradicional", "Brigadeiro (70g)", "A", 60],
    ["Palha Tradicional", "Ninho com Negresco (70g)", "R", 28],
    ["Palha Tradicional", "Café (70g)", "A", 28],
    ["Palha Tradicional", "Morango (70g)", "A", 28],
    ["Palha Tradicional", "Dois Amores (70g)", "A", 28],
    ["Palha Tradicional", "Churros (70g)", "A", 28],
    ["Palha Tradicional", "Pistache (90g)", "A", 28],
    ["Palha Tradicional", "Nozes (70g)", "A", 28],
    ["Palha Premium", "Prestígio (90g)", "A", 30],
    ["Palha Premium", "Kinder (Distribuidora) (75g)", "A", 30],
    ["Palha Premium", "Kinder (90g)", "A", 30],
    ["Palha Premium", "Maracujá (70g)", "A", 30],
    ["Palha Premium", "Dark (90g)", "A", 30],
    ["Palha Premium", "Pistache com Cobertura Chocolate Branco (90g)", "A", 30],
    ["Palha Premium", "Camafeu (90g)", "A", 30],
    ["Palha Premium", "Zero Açúcar (Cacau) (70g)", "R", 21],
    ["Palha Premium", "Zero Açúcar (Beijinho) (70g)", "R", 21],
    ["Palha Premium", "Zero Açúcar (Café) (70g)", "R", 21],
    ["Fatia de Torta", "Brigadeiro Gourmet", "R", 30],
    ["Fatia de Torta", "Doce de leite com Nozes", "R", 30],
    ["Fatia de Torta", "Ninho Oreo com Nutella", "R", 14],
    ["Fatia de Torta", "Nutella", "R", 30],
    ["Fatia de Torta", "Ouro Branco", "R", 30],
    ["Fatia de Torta", "Prestígio", "R", 30],
    ["Fatia de Torta", "Doce de Leite com Café", "R", 30],
    ["Fatia de Torta", "Intense", "R", 30],
    ["Palha de Colher", "Brigadeiro Gourmet (250g)", "R", 30],
    ["Palha de Colher", "Brigadeiro Gourmet - Baby (150g)", "R", 30],
    ["Palha de Colher", "Dois Amores (250g)", "R", 15],
    ["Palha de Colher", "Dois Amores - Baby (150g)", "R", 15],
    ["Palha de Colher", "Baunilha com Frutas Vermelhas (250g)", "R", 15],
    ["Palha de Colher", "Baunilha com Frutas Vermelhas - Baby (150g)", "R", 15],
    ["Palha de Colher", "Pistache com Frutas Vermelhas (250g)", "R", 15],
    ["Palha de Colher", "Pistache com Frutas Vermelhas - Baby (150g)", "R", 15],
    ["Brownies", "Escondidinho de Brownie Tradicional (1kg)", "R", 30],
    ["Brownies", "Escondidinho de Brownie Tradicional (600g)", "R", 30],
    ["Brownies", "Escondidinho de Brownie (250g)", "R", 30],
    ["Brownies", "Escondidinho de Brownie (250g) - CONGELADO", "C", 90],
    ["Brownies", "Escondidinho de Brownie - Baby (150g)", "R", 30],
    ["Brownies", "Escondidinho de Brownie - Baby (150g) - CONGELADO", "C", 90],
    ["Brownies", "Escondidinho de Brownie com Uva (250g)", "R", 7],
    ["Brownies", "Escondidinho de Brownie Ovomaltine (600g)", "R", null],
    ["Brownies", "Escondidinho de Ovomaltine (250g)", "R", null],
    ["Brownies", "Escondidinho de Ovomaltine - Baby (150g)", "R", null],
    ["Bolachas", "Bolacha Aveludada - Chocolate Branco (140g)", "A", 90],
    ["Bolachas", "Bolacha Aveludada - Chocolate Preto (140g)", "A", 90],
    [
      "Bolachas",
      "Bolacha Aveludada - Mista (Choc. Leite e Choc. Branco) (140g)",
      "A",
      90,
    ],
    [
      "Bolachas",
      "Bolacha Aveludada - Mista (Choc. Leite e Choc. Branco) (50g)",
      "A",
      90,
    ],
    ["Natal", "Palha Italiana de Panetone", "R", 21],
  ].map((x, i) => ({ id: i + 1, c: x[0], n: x[1], t: x[2], v: x[3] }));
let P = base(),
  cat = "",
  edit = null,
  ok;
let antigo = null,
  F = {},
  X = {},
  remoto = {},
  adm = false,
  db,
  auth;
try {
  const s = JSON.parse(localStorage.getItem(K));
  if (Array.isArray(s)) antigo = s;
} catch (e) {}
try {
  F = JSON.parse(localStorage.getItem("validade-fab")) || {};
} catch (e) {}
try {
  X = JSON.parse(localStorage.getItem("validade-estendida")) || {};
} catch (e) {}
P = [];
const dados = (p) => ({
  c: p.c,
  n: p.n,
  t: p.t,
  v: p.v || null,
  img: p.img || "",
  o: p.o ?? p.id,
  // só grava "ext" em quem tem (ou já teve) a opção Estendida
  ...(p.ext === undefined ? {} : { ext: p.ext }),
});
// Produtos com a opção "Estendida": 60 dias se estendido, 28 se não
const DIAS_EXT = 60,
  DIAS_NORMAL = 28;
const dur = (p, estendida = p.estendida) =>
  p.ext ? (estendida ? DIAS_EXT : DIAS_NORMAL) : p.v;
// Já nascem com a opção, enquanto ninguém mudar pelo "Editar produto"
const extPadrao = (p) =>
  p.c === "Palha Tradicional" && /^(Brigadeiro|Dois Amores) \(/.test(p.n);
const diasEntre = (de, ate) =>
  Math.round((new Date(ate + "T12:00") - new Date(de + "T12:00")) / 864e5);
const falha = () => {
  $("#n").textContent =
    "Não foi possível salvar no banco. Confira a internet e o seu acesso.";
};
function save() {
  if (!adm) return;
  const b = writeBatch(db);
  let q = 0;
  const ids = new Set(P.map((p) => String(p.id)));
  for (const p of P) {
    const d = dados(p);
    if (remoto[p.id] !== JSON.stringify(d)) {
      b.set(doc(db, "produtos", String(p.id)), d);
      q++;
    }
  }
  for (const id in remoto)
    if (!ids.has(id)) {
      b.delete(doc(db, "produtos", id));
      q++;
    }
  if (q) b.commit().catch(falha);
}
const alertar = () =>
  ($("#n").textContent = "Não foi possível salvar neste navegador.");
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (m) => "&#" + m.charCodeAt(0) + ";");
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
for (const k in T) {
  $("#tipo").add(new Option(T[k], k));
  $("#f").t.add(new Option(T[k], k));
}
let E = [],
  sit = "",
  sel = null;
const saveE = () => {
  if (adm) setDoc(doc(db, "config", "categorias"), { lista: E }).catch(falha);
};
const todas = () => [...new Set([...P.map((p) => p.c), ...E])];
function info(p) {
  if (!p.f || !dur(p)) return null;
  const d = new Date(p.f + "T12:00");
  d.setDate(d.getDate() + dur(p));
  const h = new Date();
  h.setHours(12, 0, 0, 0);
  const r = Math.round((d - h) / 864e5);
  return {
    s: r < 0 ? "bad" : r <= 5 ? "warn" : "good",
    txt: "Vence em " + d.toLocaleDateString("pt-BR"),
    r:
      r < 0
        ? "Vencido há " + -r + (r == -1 ? " dia" : " dias")
        : r == 0
          ? "Vence hoje"
          : r == 1
            ? "Falta 1 dia"
            : "Faltam " + r + " dias",
  };
}
function animar() {
  const l = $("#list");
  l.classList.remove("anim");
  void l.offsetWidth;
  l.classList.add("anim");
  clearTimeout(l.tm);
  l.tm = setTimeout(() => l.classList.remove("anim"), 500);
}
function draw() {
  const cats = todas();
  if (!cats.includes(cat)) cat = "";
  $("#cta").hidden = !cat;
  $("#chips").innerHTML = ["", ...cats]
    .map(
      (c) =>
        `<button class="${c === cat ? "on" : ""}" aria-pressed="${c === cat}" data-c="${esc(c)}">${esc(c || "Todas")}</button>`,
    )
    .join("");
  $("#cats").innerHTML = cats.map((c) => `<option value="${esc(c)}">`).join("");
  const q = norm($("#q").value),
    t = $("#tipo").value,
    o = +$("#ord").value;
  let L = P.filter(
    (p) =>
      (!cat || p.c === cat) &&
      (!t || p.t === t) &&
      norm(p.n + " " + p.c).includes(q),
  );
  if (o) L.sort((a, b) => !dur(a) - !dur(b) || o * (dur(a) - dur(b)));
  $("#n").textContent = L.length + (L.length === 1 ? " produto" : " produtos");
  const row = (p) => {
    const v = dur(p);
    return `<div class="i" data-o="${p.id}">${o ? "" : `<button class="grip ad" data-g="${p.id}" aria-label="Mover ${esc(p.n)} (arraste ou use as setas)">⠿</button>`}<div class="d ${p.t}">${v || "?"}<small>${v ? (v === 1 ? "dia" : "dias") : "definir"}</small></div>
<button class="f" data-f="${p.id}" aria-label="${p.img ? "Trocar" : "Adicionar"} foto de ${esc(p.n)}">${p.img ? `<img src="${esc(p.img)}" alt="">` : '<span class="ad">+ foto</span>'}</button>
<div><button class="nm" data-o="${p.id}">${esc(p.n)}</button><div class="t ${p.t}">${T[p.t]}${o ? ", " + esc(p.c) : ""}${p.ext && p.estendida ? " · Estendida" : ""}</div>${v ? "" : '<div class="v">Validade não informada</div>'}</div>
<div class="x ad"><button data-e="${p.id}">Editar</button><button data-x="${p.id}">Excluir</button></div></div>`;
  };
  $("#list").innerHTML =
    !L.length && !(cat && !P.some((p) => p.c === cat))
      ? "<p>Nenhum produto encontrado. Mude a pesquisa ou crie um novo produto.</p>"
      : o
        ? "<h2>Por validade</h2>" + L.map(row).join("")
        : cats
            .map((c) => {
              const g = L.filter((p) => p.c === c),
                vazia =
                  !P.some((p) => p.c === c) &&
                  (!cat || cat === c) &&
                  !q &&
                  !t &&
                  !sit;
              return g.length || vazia
                ? `<h2>${esc(c)}</h2>` +
                    (g.map(row).join("") ||
                      '<p class="v">Categoria sem produtos.</p>')
                : "";
            })
            .join("");
}
function abrir(p) {
  edit = p;
  const f = $("#f");
  f.reset();
  $("#ft").textContent = p ? "Editar produto" : "Novo produto";
  if (p) {
    f.n.value = p.n;
    f.c.value = p.c;
    f.t.value = p.t;
    f.v.value = p.v || "";
    f.ext.checked = !!p.ext;
  } else f.c.value = cat;
  travarDuracao();
  $("#dlg").showModal();
}
// Com "Estendida" disponível, a duração é fixa (28 ou 60 dias)
function travarDuracao() {
  const f = $("#f"),
    ext = f.ext.checked;
  f.v.disabled = ext;
  if (ext) f.v.value = DIAS_NORMAL;
}
$("#f").ext.onchange = travarDuracao;
function perguntar(m, fn, botao = "Confirmar") {
  $("#cm").textContent = m;
  $("#sim").textContent = botao;
  ok = fn;
  $("#cf").showModal();
}
$("#f").onsubmit = () => {
  const f = $("#f"),
    d = {
      n: f.n.value.trim(),
      c: f.c.value.trim(),
      t: f.t.value,
      v: parseInt(f.v.value) || null,
    };
  if (f.ext.checked || edit?.ext !== undefined) d.ext = f.ext.checked;
  if (edit) Object.assign(edit, d);
  else P.push({ id: Date.now(), ...d });
  save();
  setTimeout(draw);
};
$("#novo").onclick = () => abrir();
$("#no").onclick = () => $("#dlg").close();
$("#nao").onclick = () => $("#cf").close();
$("#sim").onclick = () => {
  $("#cf").close();
  ok();
  draw();
};
$("#reset").onclick = () =>
  perguntar("Enviar a tabela de produtos para o banco de dados?", () => {
    P = antigo || base();
    save();
  });
$("#chips").onclick = (e) => {
  if (e.target.dataset.c !== undefined) {
    cat = e.target.dataset.c;
    draw();
    animar();
  }
};
const achar = (id) => P.find((p) => p.id == id);
function detalhe() {
  const p = sel;
  $("#dn").textContent = p.n;
  $("#di").textContent =
    p.c +
    ". " +
    T[p.t] +
    ". " +
    (p.ext
      ? (p.estendida ? "Estendida: dura " : "Não estendida: dura ") +
        dur(p) +
        " dias."
      : p.v
        ? "Dura " + p.v + " dias."
        : "Validade não informada.");
  $("#dext").hidden = !p.ext;
  $("#est-op").checked = !!p.estendida;
  $("#dimg").hidden = !p.img;
  if (p.img) $("#dimg").src = p.img;
  $("#df").textContent = p.img ? "Trocar foto" : "Adicionar foto";
  $("#dr").hidden = !p.img;
  $("#fab").value = p.f || "";
  const i = info(p);
  $("#dv").className = i ? i.s : "";
  $("#dv").textContent = i
    ? i.txt + ". " + i.r + "."
    : dur(p)
      ? "Informe a data para ver o vencimento."
      : "Edite o produto e informe a duração em dias.";
}
const abrirDet = (p) => {
  sel = p;
  detalhe();
  $("#det").showModal();
};
const foto = (p) => {
  sel = p;
  $("#file").value = "";
  $("#file").click();
};
$("#file").onchange = async (e) => {
  const a = e.target.files[0];
  if (!a) return;
  try {
    const b = await createImageBitmap(a),
      m = Math.min(b.width, b.height),
      c = document.createElement("canvas");
    c.width = c.height = Math.min(360, m); // sempre quadrada (1:1)
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(b, (b.width - m) / 2, (b.height - m) / 2, m, m, 0, 0, c.width, c.height);
    sel.img = c.toDataURL("image/jpeg", 0.75);
    draw();
    if ($("#det").open) detalhe();
    save();
  } catch (e) {
    $("#n").textContent = "Não foi possível abrir essa imagem. Use JPG ou PNG.";
  }
};
$("#list").onclick = (e) => {
  const b = e.target.closest("button"),
    d = (b || e.target.closest(".i"))?.dataset;
  if (!d) return;
  if (d.f) (adm ? foto : abrirDet)(achar(d.f));
  else if (d.e) abrir(achar(d.e));
  else if (d.x) {
    const p = achar(d.x);
    perguntar(`Excluir "${p.n}" (${p.c})?`, () => {
      P = P.filter((x) => x !== p);
      save();
    });
  } else if (d.o) abrirDet(achar(d.o));
};
$("#fab").onchange = () => {
  sel.f = F[sel.id] = $("#fab").value;
  try {
    localStorage.setItem("validade-fab", JSON.stringify(F));
  } catch (e) {}
  detalhe();
  draw();
};
$("#est-op").onchange = () => {
  sel.estendida = X[sel.id] = $("#est-op").checked;
  try {
    localStorage.setItem("validade-estendida", JSON.stringify(X));
  } catch (e) {}
  detalhe();
  draw();
};
$("#df").onclick = () => foto(sel);
$("#dr").onclick = () => {
  delete sel.img;
  save();
  detalhe();
  draw();
};
$("#ok").onclick = () => $("#det").close();
$("#de").onclick = () => {
  $("#det").close();
  abrir(sel);
};
$("#dd").onclick = () => {
  const p = { ...sel, id: Date.now(), n: sel.n + " (cópia)", f: "", estendida: false };
  delete p.o;
  P.push(p);
  save();
  draw();
  $("#det").close();
  abrir(p);
};
let velha = "";
const cform = $("#cform");
const abrirCat = (v) => {
  velha = v;
  cform.reset();
  $("#ct").textContent = v ? "Renomear categoria" : "Nova categoria";
  cform.elements.nome.value = v;
  $("#cd").showModal();
};
$("#nc").onclick = () => abrirCat("");
$("#ren").onclick = () => abrirCat(cat);
$("#cn").onclick = () => $("#cd").close();
cform.onsubmit = () => {
  let v = cform.elements.nome.value.trim();
  if (!v) return;
  v = todas().find((c) => norm(c) === norm(v) && c !== velha) || v;
  if (velha) {
    P.forEach((p) => {
      if (p.c === velha) p.c = v;
    });
    E = E.filter((c) => c !== velha);
  }
  if (!E.includes(v)) E.push(v);
  cat = v;
  sit = "";
  $("#q").value = "";
  $("#tipo").value = "";
  save();
  saveE();
  setTimeout(draw);
};
$("#del").onclick = () => {
  const q = P.filter((p) => p.c === cat).length;
  perguntar(
    `Excluir a categoria "${cat}"${q ? ` e os ${q} produtos dela` : ""}?`,
    () => {
      P = P.filter((p) => p.c !== cat);
      E = E.filter((c) => c !== cat);
      cat = "";
      save();
      saveE();
    },
  );
};
for (const s of ["#q", "#tipo", "#ord"]) $(s).oninput = draw;
draw();
animar();
if (firebaseConfig.apiKey === "COLE_AQUI") {
  $("#n").textContent = "Falta colar a configuração do Firebase no arquivo.";
} else {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  const erro = () => {
    $("#n").textContent =
      "Não foi possível carregar os dados. Confira as regras do Firestore.";
  };
  onSnapshot(
    collection(db, "produtos"),
    (s) => {
      remoto = {};
      P = s.docs
        .map((d) => {
          const p = { ...d.data(), id: +d.id };
          if (p.ext === undefined && extPadrao(p)) p.ext = true;
          remoto[d.id] = JSON.stringify(dados(p));
          p.f = F[d.id] || "";
          p.estendida = !!X[d.id];
          return p;
        })
        .sort((a, b) => (a.o ?? a.id) - (b.o ?? b.id));
      $("#reset").hidden = P.length > 0;
      if (edit) edit = achar(edit.id) || null;
      draw();
      if (sel) {
        const p = achar(sel.id);
        if (p) {
          sel = p;
          if ($("#det").open) detalhe();
        } else $("#det").close();
      }
    },
    erro,
  );
  onSnapshot(
    doc(db, "config", "categorias"),
    (s) => {
      E = s.data()?.lista || [];
      draw();
    },
    erro,
  );
  onAuthStateChanged(auth, async (u) => {
    adm = false;
    if (u) {
      try {
        adm = (await getDoc(doc(db, "admins", u.uid))).exists();
      } catch (e) {}
    }
    document.body.classList.toggle("adm", adm);
    $("#login").textContent = u ? "Sair" : "Entrar (equipe)";
    draw();
    if (u && !adm)
      $("#n").textContent = "Essa conta não tem permissão para editar.";
  });
}
$("#login").onclick = () => {
  if (!auth) return;
  if (auth.currentUser) signOut(auth);
  else {
    $("#le").textContent = "";
    $("#lg").showModal();
  }
};
$("#ln").onclick = () => $("#lg").close();
$("#lf").onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target.elements;
  try {
    await signInWithEmailAndPassword(auth, f.email.value, f.senha.value);
    e.target.reset();
    $("#lg").close();
  } catch (x) {
    $("#le").textContent = "Não foi possível entrar. Confira e-mail e senha.";
  }
};

// ===== Lotes (qualquer visitante pode criar, editar e excluir) =====
let lotes = [],
  loteId = null;
const data = (iso) => new Date(iso + "T12:00").toLocaleDateString("pt-BR");
const produto = (id) => P.find((p) => String(p.id) === String(id));

function vencimento() {
  const p = produto($("#lp").value),
    f = $("#lfab").value;
  if (!p || !dur(p) || !f) return "";
  const d = new Date(f + "T12:00");
  d.setDate(d.getDate() + dur(p, $("#lest").checked));
  return d.toISOString().slice(0, 10);
}
function previa() {
  const p = produto($("#lp").value),
    v = vencimento();
  $("#lext").hidden = !p?.ext;
  $("#lv").textContent = v
    ? "Validade: " + data(v)
    : p && !dur(p)
      ? "Este produto ainda não tem duração cadastrada."
      : "Escolha o produto e a fabricação.";
}
function desenharLotes() {
  const q = norm($("#lq").value),
    num = norm($("#lnum").value.trim()),
    ordem = $("#lord").value;
  const hoje = new Date();
  hoje.setHours(12, 0, 0, 0);
  const L = lotes
    .filter((l) => !num || norm(l.lote) === num)
    .filter((l) =>
      norm(l.lote + " " + (produto(l.prod)?.n || l.nome)).includes(q),
    )
    .sort((x, y) =>
      ordem === "num"
        ? x.lote.localeCompare(y.lote, "pt-BR", { numeric: true })
        : (ordem === "longe" ? -1 : 1) * x.venc.localeCompare(y.venc),
    );
  $("#llist").innerHTML =
    L.map((l) => {
      const p = produto(l.prod);
      const r = Math.round((new Date(l.venc + "T12:00") - hoje) / 864e5);
      const [s, txt] =
        r < 0
          ? ["bad", "Vencido"]
          : r === 0
            ? ["warn", "Vence hoje"]
            : [
                r <= 5 ? "warn" : "good",
                r === 1 ? "Falta 1 dia" : `Faltam ${r} dias`,
              ];
      return `<div class="lote">
      ${p?.img ? `<img class="foto" src="${esc(p.img)}" alt="">` : '<span class="foto sem">sem foto</span>'}
      <b class="titulo">Lote ${esc(l.lote)} - ${esc(p ? p.n : l.nome)}</b>
      <span class="categoria v">${esc(p?.c || "")}${p?.ext && diasEntre(l.f, l.venc) === DIAS_EXT ? " · Estendida" : ""}</span>
      <div class="qtd"><span class="v">Quantidade</span> <b>${l.qtd ?? "—"}</b></div>
      <div class="fab"><span class="v">Fabricação</span><br>${data(l.f)}</div>
      <div class="val ${s}"><span class="v">Validade</span><br><b>${data(l.venc)}</b><br>${txt}</div>
      <div class="acoes"><button data-le="${esc(l.id)}">Editar</button> <button data-lx="${esc(l.id)}">Excluir</button></div></div>`;
    }).join("") || "<p>Nenhum lote encontrado.</p>";
}
function abrirLote(l) {
  loteId = l?.id || null;
  $("#lform").reset();
  $("#ltit").textContent = l ? "Editar lote" : "Novo lote";
  $("#lp").innerHTML =
    '<option value="">Escolha o produto</option>' +
    todas()
      .map(
        (cat) =>
          `<optgroup label="${esc(cat)}">` +
          P.filter((p) => p.c === cat)
            .map((p) => `<option value="${p.id}">${esc(p.n)}</option>`)
            .join("") +
          "</optgroup>",
      )
      .join("");
  if (l) {
    $("#lnome").value = l.lote;
    $("#lp").value = l.prod;
    $("#lfab").value = l.f;
    $("#lqtd").value = l.qtd ?? "";
    $("#lest").checked = diasEntre(l.f, l.venc) === DIAS_EXT;
  }
  previa();
  $("#ld").showModal();
}
function aba(nome) {
  document
    .querySelectorAll("main")
    .forEach((m) => (m.hidden = m.id !== "aba-" + nome));
  document
    .querySelectorAll("[data-aba]")
    .forEach((b) => b.classList.toggle("on", b.dataset.aba === nome));
  $("#titulo").textContent = document.querySelector(
    `[data-aba="${nome}"]`,
  ).textContent;
  $("#menu").close();
  if (nome === "lotes") desenharLotes();
  else desenharEstoque();
}
document
  .querySelectorAll("[data-aba]")
  .forEach((b) => (b.onclick = () => aba(b.dataset.aba)));
$("#lnovo").onclick = () => abrirLote();
$("#lcancel").onclick = () => $("#ld").close();
$("#lq").oninput = $("#lnum").oninput = $("#lord").onchange = desenharLotes;
$("#lp").onchange = $("#lfab").onchange = $("#lest").onchange = previa;
// número do lote: só dígitos
$("#lnome").oninput = (e) => {
  e.target.value = e.target.value.replace(/\D/g, "");
};

if (db) {
  const falhaLote = () =>
    ($("#lmsg").textContent =
      "Não foi possível acessar os lotes. Confira as regras do Firestore.");
  onSnapshot(
    collection(db, "lotes"),
    (s) => {
      lotes = s.docs.map((d) => ({ ...d.data(), id: d.id }));
      desenharLotes();
    },
    falhaLote,
  );
  onSnapshot(collection(db, "produtos"), () => setTimeout(desenharLotes));

  $("#lform").onsubmit = (e) => {
    const venc = vencimento(),
      p = produto($("#lp").value),
      lote = $("#lnome").value.trim();
    if (!venc || !lote) {
      e.preventDefault();
      previa();
      return;
    }
    const ref = loteId
      ? doc(db, "lotes", loteId)
      : doc(collection(db, "lotes"));
    setDoc(ref, {
      lote,
      prod: String(p.id),
      nome: p.n,
      f: $("#lfab").value,
      qtd: Number($("#lqtd").value),
      venc,
    }).catch(falhaLote);
  };
  $("#llist").onclick = (e) => {
    const d = e.target.dataset;
    const l = lotes.find((x) => x.id === (d.le || d.lx));
    if (!l) return;
    if (d.le) abrirLote(l);
    else
      perguntar(`Excluir o lote "${l.lote}"?`, () =>
        deleteDoc(doc(db, "lotes", l.id)).catch(falhaLote),
      );
  };
}

// ===== Filtros em abas, visíveis só durante a pesquisa =====
const filtros = document.createElement("div");
filtros.id = "filtros";
filtros.hidden = true;
$("#q").parentElement.append(filtros);
function desenharFiltros() {
  filtros.hidden = !$("#q").value && !$("#tipo").value && !$("#ord").value;
  filtros.innerHTML = ["tipo", "ord"]
    .flatMap((id) =>
      [...$("#" + id).options].map(
        (o) =>
          `<button type="button" data-id="${id}" data-v="${o.value}" class="${$("#" + id).value === o.value ? "on" : ""}">${o.text}</button>`,
      ),
    )
    .join("");
}
filtros.onclick = (e) => {
  const { id, v } = e.target.dataset;
  if (!id) return;
  $("#" + id).value = v;
  draw();
  desenharFiltros();
};
$("#q").addEventListener("input", desenharFiltros);

// ===== Arrastar produtos para organizar (só a equipe, dentro da categoria) =====
const linhas = (cat) =>
  [...document.querySelectorAll("#list .i")].filter(
    (el) => achar(el.dataset.o)?.c === cat,
  );

function gravarOrdem(cat) {
  const itens = linhas(cat).map((el) => achar(el.dataset.o));
  const posicoes = itens.map((p) => p.o ?? p.id).sort((x, y) => x - y);
  itens.forEach((p, i) => (p.o = posicoes[i]));
  P.sort((x, y) => (x.o ?? x.id) - (y.o ?? y.id));
  save();
  draw();
}

$("#list").addEventListener("pointerdown", (e) => {
  const grip = e.target.closest(".grip");
  if (!grip || !adm) return;
  e.preventDefault();
  const linha = grip.closest(".i");
  const cat = achar(grip.dataset.g).c;
  linha.classList.add("arrastando");
  const mover = (ev) => {
    if (ev.clientY < 70) window.scrollBy(0, -12);
    if (ev.clientY > window.innerHeight - 70) window.scrollBy(0, 12);
    const outras = linhas(cat).filter((el) => el !== linha);
    if (!outras.length) return;
    const depois = outras.find((el) => {
      const r = el.getBoundingClientRect();
      return ev.clientY < r.top + r.height / 2;
    });
    if (depois) depois.before(linha);
    else outras.at(-1).after(linha);
  };
  const soltar = () => {
    window.removeEventListener("pointermove", mover);
    window.removeEventListener("pointerup", soltar);
    window.removeEventListener("pointercancel", soltar);
    gravarOrdem(cat);
  };
  window.addEventListener("pointermove", mover);
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);
});

$("#list").addEventListener("keydown", (e) => {
  const grip = e.target.closest(".grip");
  if (!grip || !adm || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
  e.preventDefault();
  const id = grip.dataset.g;
  const cat = achar(id).c;
  const linha = grip.closest(".i");
  const grupo = linhas(cat);
  const alvo = grupo[grupo.indexOf(linha) + (e.key === "ArrowUp" ? -1 : 1)];
  if (!alvo) return;
  if (e.key === "ArrowUp") alvo.before(linha);
  else alvo.after(linha);
  gravarOrdem(cat);
  document.querySelector(`.grip[data-g="${id}"]`)?.focus();
});

// ===== Estoque, alertas e produção (independente dos lotes) =====
let estoque = {},
  grupos = [], // todos os produtos da aba Produção
  marcados = {}, // escolhas feitas na tela; sem escolha, vale "está em falta"
  estId = null;
const MINIMO = 6; // com 6 ou menos na loja, precisa produzir
const dias = (iso) =>
  Math.round(
    (new Date(iso + "T12:00") - new Date().setHours(12, 0, 0, 0)) / 864e5,
  );
const situacao = (d) =>
  d < 0
    ? ["bad", "vencido"]
    : d === 0
      ? ["warn", "vence hoje"]
      : [
          d <= 5 ? "warn" : "good",
          d === 1 ? "falta 1 dia" : `faltam ${d} dias`,
        ];
const miniatura = (p) =>
  p.img
    ? `<img class="mini" src="${esc(p.img)}" alt="">`
    : '<span class="mini sem">sem foto</span>';

function resumo(p) {
  const e = estoque[p.id];
  const itens = [...(e?.itens || [])].sort((x, y) =>
    (x.val || "").localeCompare(y.val || ""),
  );
  const soma = (l) => l.reduce((s, x) => s + x.q, 0);
  return {
    e,
    itens,
    total: soma(itens),
    bons: soma(itens.filter((x) => !x.val || dias(x.val) >= 0)),
    min: MINIMO,
  };
}
const cartao = (p, texto) =>
  `<div class="est">${miniatura(p)}<div><b>${esc(p.n)}</b><div class="v">${esc(p.c)}</div></div>${texto}</div>`;
const linhaVal = (x) => {
  if (!x.val) return `<div>${x.q} un. sem validade informada</div>`;
  const [s, t] = situacao(dias(x.val));
  return `<div class="${s}">${x.q} un. até ${data(x.val)} (${t})</div>`;
};

function desenharEstoque() {
  const q = norm($("#eq").value);
  const abertos = [...document.querySelectorAll("#elist details[open]")].map(
    (d) => d.dataset.id,
  );
  $("#elist").innerHTML =
    P.filter((p) => norm(p.n + " " + p.c).includes(q))
      .map((p) => {
        const r = resumo(p);
        return cartao(
          p,
          `<div class="passo"><button type="button" class="ad" data-menos="${p.id}" aria-label="Tirar 1 de ${esc(p.n)}" ${r.total ? "" : "disabled"}>−</button><div class="total">${r.total}<small>no total</small></div><button type="button" class="ad" data-mais="${p.id}" aria-label="Adicionar 1 em ${esc(p.n)}">+</button></div>
      <details data-id="${p.id}"><summary>Validades (${r.itens.length})</summary>${r.itens.map(linhaVal).join("") || "<div>Sem estoque.</div>"}</details>
      <button class="ad" data-est="${p.id}">Editar estoque</button>`,
        );
      })
      .join("") || "<p>Nenhum produto encontrado.</p>";
  abertos.forEach((id) => {
    const d = document.querySelector(`#elist details[data-id="${id}"]`);
    if (d) d.open = true;
  });

  const controlados = P.filter((p) => estoque[p.id]).map((p) => ({
    p,
    ...resumo(p),
  }));
  const perto = controlados.filter((r) =>
    r.itens.some((x) => dias(x.val) <= 5),
  );
  const pouco = controlados
    .filter((r) => r.bons <= r.min)
    .sort((x, y) => x.bons - y.bons);
  const nada = "<p>Nada por aqui.</p>";
  $("#aperto").innerHTML =
    perto
      .map((r) =>
        cartao(
          r.p,
          `<div class="cheia">${r.itens
            .filter((x) => dias(x.val) <= 5)
            .map(linhaVal)
            .join("")}</div>`,
        ),
      )
      .join("") || nada;
  $("#apouco").innerHTML =
    pouco
      .map((r) =>
        cartao(
          r.p,
          `<div class="total warn">${r.bons}<small>na loja</small></div>`,
        ),
      )
      .join("") || nada;
  // Produção: junta a versão "estendida" com o produto normal de mesmo nome
  const semExtendido = (s) =>
    s
      .replace(/[\s\-–]*[([]?\s*e[xs]tendid[oa]\s*[)\]]?/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  const mapa = new Map();
  P.forEach((original) => {
    const r = resumo(original);
    const p = {
      ...original,
      n: semExtendido(original.n),
      c: semExtendido(original.c) || original.c,
    };
    const normal = p.n === original.n;
    const chave = norm(p.c + "|" + p.n).replace(/\s+/g, "");
    const g = mapa.get(chave) || {
      chave,
      p,
      bons: 0,
      min: r.min,
      normal,
      controlado: false,
    };
    g.bons += r.bons;
    g.controlado ||= !!r.e;
    if (normal) Object.assign(g, { p, min: r.min, normal });
    else if (!g.normal) g.min = Math.max(g.min, r.min);
    mapa.set(chave, g);
  });
  grupos = [...mapa.values()];
  grupos.forEach((g) => (g.falta = g.controlado && g.bons <= g.min));
  desenharProducao();
}

const marcado = (g) => marcados[g.chave] ?? g.falta;
const porCategoria = (lista) =>
  [...new Set([...todas(), ...lista.map((g) => g.p.c)])]
    .map((c) => ({
      c,
      itens: lista
        .filter((g) => g.p.c === c)
        .sort((x, y) => y.falta - x.falta || x.bons - y.bons),
    }))
    .filter((g) => g.itens.length);

function contar() {
  const n = grupos.filter(marcado).length;
  $("#pcont").textContent =
    n + (n === 1 ? " item selecionado" : " itens selecionados");
}
function desenharProducao() {
  $("#plist").innerHTML =
    porCategoria(grupos)
      .map(
        (c) =>
          `<h2>${esc(c.c)}</h2>` +
          c.itens
            .map(
              (g) =>
                `<label class="est sel">${miniatura(g.p)}<div><b>${esc(g.p.n)}</b><div class="v">${g.falta ? '<span class="warn">Em falta</span>' : ""}</div></div><div class="total">${g.bons}<small>na loja</small></div><input type="checkbox" data-sel="${esc(g.chave)}" ${marcado(g) ? "checked" : ""} aria-label="Incluir ${esc(g.p.n)}"></label>`,
            )
            .join(""),
      )
      .join("") || "<p>Nenhum produto cadastrado.</p>";
  contar();
}
$("#plist").onchange = (e) => {
  const { sel } = e.target.dataset;
  if (sel === undefined) return;
  marcados[sel] = e.target.checked;
  $("#pmsg").textContent = "";
  contar();
};
const marcarTodos = (valor) => {
  grupos.forEach((g) => (marcados[g.chave] = valor));
  $("#pmsg").textContent = "";
  desenharProducao();
};
$("#ptodos").onclick = () => marcarTodos(true);
$("#pnenhum").onclick = () => marcarTodos(false);
$("#pfaltas").onclick = () => {
  marcados = {};
  $("#pmsg").textContent = "";
  desenharProducao();
};

function novaLinha(x = { q: "", val: "" }) {
  const d = document.createElement("div");
  d.className = "linha";
  d.innerHTML = `<label>Quantidade<input type="number" min="0" step="1" required value="${x.q}"></label><label>Validade (opcional)<input type="date" value="${esc(x.val || "")}"></label><button type="button" aria-label="Remover validade">✕</button>`;
  d.querySelector("button").onclick = () => d.remove();
  $("#elinhas").append(d);
}
// Soma ou tira 1 unidade sem perguntar a validade
function ajustar(id, passo) {
  const itens = (estoque[id]?.itens || []).map((x) => ({ ...x }));
  if (passo > 0) {
    const semData = itens.find((x) => !x.val);
    if (semData) semData.q++;
    else itens.push({ q: 1, val: "" });
  } else {
    // sai primeiro o que não tem data, depois o que vence antes; vencidos por último
    const peso = (x) => (!x.val ? 0 : dias(x.val) >= 0 ? 1 : 2);
    const alvo = itens
      .filter((x) => x.q > 0)
      .sort(
        (x, y) =>
          peso(x) - peso(y) || (x.val || "").localeCompare(y.val || ""),
      )[0];
    if (!alvo) return;
    alvo.q--;
  }
  const novo = { min: MINIMO, itens: itens.filter((x) => x.q > 0) };
  estoque[id] = novo; // já vale para o próximo toque
  desenharEstoque();
  setDoc(doc(db, "estoque", id), novo).catch(() => {
    $("#emsg").textContent =
      "Não foi possível salvar o estoque. Confira a internet e o seu acesso.";
  });
}
$("#elist").onclick = (ev) => {
  const { mais, menos } = ev.target.dataset;
  if ((mais || menos) && adm) {
    ajustar(mais || menos, mais ? 1 : -1);
    document
      .querySelector(`[data-${mais ? "mais" : "menos"}="${mais || menos}"]`)
      ?.focus({ preventScroll: true });
    return;
  }
  const id = ev.target.dataset.est;
  if (!id || !adm) return;
  estId = id;
  const r = resumo(achar(id));
  $("#etit").textContent = achar(id).n;
  $("#elinhas").innerHTML = "";
  r.itens.forEach(novaLinha);
  if (!r.itens.length) novaLinha();
  $("#ed").showModal();
};
$("#emais").onclick = () => novaLinha();
$("#ecancel").onclick = () => $("#ed").close();
$("#eq").oninput = desenharEstoque;

if (db) {
  const falhaEst = () =>
    ($("#emsg").textContent =
      "Não foi possível acessar o estoque. Confira as regras do Firestore.");
  onSnapshot(
    collection(db, "estoque"),
    (s) => {
      estoque = Object.fromEntries(s.docs.map((d) => [d.id, d.data()]));
      desenharEstoque();
    },
    falhaEst,
  );
  onSnapshot(collection(db, "produtos"), () => setTimeout(desenharEstoque));
  $("#ezerar").onclick = () => {
    if (!adm) return;
    const ids = Object.keys(estoque).filter((id) => estoque[id].itens?.length);
    $("#emsg").textContent = ids.length ? "" : "O estoque já está zerado.";
    if (!ids.length) return;
    perguntar(
      "Zerar o estoque de TODOS os produtos? Todas as quantidades e validades serão apagadas e não dá para desfazer.",
      () => {
        const b = writeBatch(db);
        ids.forEach((id) =>
          b.set(doc(db, "estoque", id), { min: MINIMO, itens: [] }),
        );
        b.commit().catch(falhaEst);
      },
      "Sim, zerar tudo",
    );
  };
  $("#eform").onsubmit = () => {
    const itens = [...document.querySelectorAll("#elinhas .linha")]
      .map((d) => {
        const [n, v] = d.querySelectorAll("input");
        return { q: Number(n.value), val: v.value };
      })
      .filter((x) => x.q > 0);
    setDoc(doc(db, "estoque", estId), {
      min: MINIMO,
      itens,
    }).catch(falhaEst);
  };
}

// ===== Folha para a fábrica (PDF ou imagem), disponível a qualquer visitante =====
function relatorio() {
  desenharEstoque(); // recalcula com a data de hoje
  const escolhidos = grupos.filter(marcado);
  $("#pmsg").className = "bad";
  $("#pmsg").textContent = escolhidos.length
    ? ""
    : "Selecione pelo menos um item para gerar o arquivo.";
  return porCategoria(escolhidos);
}
const tituloFolha = (lista) =>
  lista.every((c) => c.itens.every((g) => g.falta))
    ? "Itens em falta na loja"
    : "Itens para produzir";
const agora = () =>
  new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

$("#ppdf").onclick = async () => {
  const lista = relatorio();
  if (!lista.length) return;
  $("#folha").innerHTML =
    `<h1>${tituloFolha(lista)}</h1><p>Gerado em ${agora()}</p>` +
    lista
      .map(
        (g) =>
          `<h2>${esc(g.c)}</h2>` +
          g.itens
            .map(
              (i) =>
                `<div class="fl">${miniatura(i.p)}<b>${esc(i.p.n)}</b><div><strong>${i.bons}</strong> na loja</div></div>`,
            )
            .join(""),
      )
      .join("");
  await Promise.all(
    [...document.querySelectorAll("#folha img")].map((i) =>
      i.decode().catch(() => {}),
    ),
  );
  window.print();
};

const carregar = (src) =>
  new Promise((ok) => {
    if (!src) return ok(null);
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = src;
  });

function quebrar(x, texto, largura) {
  const linhas = [""];
  for (const p of texto.split(" ")) {
    const tenta = (linhas.at(-1) + " " + p).trim();
    if (x.measureText(tenta).width > largura && linhas.at(-1)) linhas.push(p);
    else linhas[linhas.length - 1] = tenta;
  }
  return linhas;
}

// Altura máxima de cada imagem; passou disso, continua em outra
const ALTURA_MAX = 3000;
function paginar(lista) {
  const paginas = [];
  let pag, y;
  const nova = () => {
    paginas.push((pag = []));
    y = 190;
  };
  nova();
  for (const g of lista) {
    let titulo = false;
    for (const i of g.itens) {
      const precisa = 132 + (titulo ? 0 : 90);
      if (y + precisa + 30 > ALTURA_MAX) {
        nova();
        titulo = false;
      }
      if (!titulo) {
        pag.push({ c: g.c, itens: [] });
        y += 90;
        titulo = true;
      }
      pag.at(-1).itens.push(i);
      y += 132;
    }
  }
  return paginas;
}

$("#pimg").onclick = async () => {
  const lista = relatorio();
  if (!lista.length) return;
  const fonte = (peso, px) =>
    `${peso} ${px}px "Bricolage Grotesque", system-ui, sans-serif`;
  const botao = $("#pimg");
  botao.disabled = true;
  try {
    await Promise.all(
      [400, 600, 800].map((p) => document.fonts.load(fonte(p, 30))),
    );
    for (const g of lista)
      for (const i of g.itens) i.foto = await carregar(i.p.img);
    const paginas = paginar(lista),
      total = paginas.length,
      titulo = tituloFolha(lista),
      quando = agora(),
      hoje = new Date().toLocaleDateString("pt-BR").replaceAll("/", "-"),
      L = 1080;
    for (const [n, pagina] of paginas.entries()) {
      const c = document.createElement("canvas");
      c.width = L;
      c.height =
        190 + pagina.reduce((s, g) => s + 90 + g.itens.length * 132, 0) + 30;
      const x = c.getContext("2d");
      const escrever = (t, px, py, peso, tam, cor = "#2e1a14", alinha = "left") => {
        x.font = fonte(peso, tam);
        x.fillStyle = cor;
        x.textAlign = alinha;
        x.fillText(t, px, py);
      };
      const caixa = (cor, px, py, w, h) => {
        x.fillStyle = cor;
        x.fillRect(px, py, w, h);
      };
      caixa("#fffaf6", 0, 0, L, c.height);
      caixa("#3b2018", 0, 0, L, 160);
      escrever(titulo, 40, 80, 800, 54, "#ffecdc");
      escrever("Gerado em " + quando, 40, 125, 400, 28, "#ffecdc");
      if (total > 1)
        escrever(`Parte ${n + 1} de ${total}`, L - 40, 125, 600, 28, "#ffecdc", "right");
      let y = 190;
      for (const g of pagina) {
        escrever(g.c, 40, y + 45, 800, 38);
        caixa("#3b2018", 40, y + 62, L - 80, 3);
        y += 90;
        for (const i of g.itens) {
          if (i.foto) {
            // recorte quadrado central, sem distorcer
            const m = Math.min(i.foto.width, i.foto.height);
            x.drawImage(i.foto, (i.foto.width - m) / 2, (i.foto.height - m) / 2, m, m, 40, y + 10, 110, 110);
          } else {
            caixa("#eeded1", 40, y + 10, 110, 110);
            escrever("sem foto", 95, y + 72, 400, 22, "#76635e", "center");
          }
          x.font = fonte(600, 32);
          const nome = quebrar(x, i.p.n, 640).slice(0, 3);
          nome.forEach((t, k) =>
            escrever(t, 175, y + 76 - (nome.length - 1) * 19 + k * 38, 600, 32),
          );
          escrever(String(i.bons), L - 40, y + 62, 800, 52, "#2e1a14", "right");
          escrever("na loja", L - 40, y + 100, 400, 24, "#76635e", "right");
          caixa("#eeded1", 40, y + 130, L - 80, 2);
          y += 132;
        }
      }
      const blob = await new Promise((ok) => c.toBlob(ok));
      if (!blob) throw new Error("imagem vazia");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `producao-${hoje}${total > 1 ? "-parte-" + (n + 1) : ""}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      // pausa curta para o navegador não descartar o próximo download
      await new Promise((ok) => setTimeout(ok, 500));
    }
    if (total > 1) {
      $("#pmsg").className = "v";
      $("#pmsg").textContent =
        `Foram geradas ${total} imagens. Se o navegador perguntar, permita baixar vários arquivos.`;
    }
  } catch (e) {
    $("#pmsg").textContent = "Não foi possível gerar a imagem. Use o PDF.";
  } finally {
    botao.disabled = false;
  }
};

// ===== Menu lateral =====
$("#abrir").onclick = () => $("#menu").showModal();
$("#fechar").onclick = () => $("#menu").close();
$("#menu").onclick = (e) => {
  if (e.target === $("#menu")) $("#menu").close(); // toque fora fecha
};

// ===== Calendário de vencimentos (lotes + validades do estoque) =====
let mes = new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  diaSel = null;
const dois = (n) => String(n).padStart(2, "0");
const chaveDia = (d) =>
  `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;

function vencimentos() {
  const mapa = {};
  const juntar = (dia, item) => (mapa[dia] ||= []).push(item);
  for (const l of lotes)
    if (l.qtd !== 0)
      juntar(l.venc, {
        p: produto(l.prod) || { n: l.nome, c: "" },
        txt: `Lote ${l.lote}: ${l.qtd ?? "?"} un.`,
      });
  for (const p of P)
    for (const x of estoque[p.id]?.itens || [])
      if (x.val) juntar(x.val, { p, txt: `Estoque da loja: ${x.q} un.` });
  return mapa;
}

function desenharCalendario() {
  const mapa = vencimentos(),
    ano = mes.getFullYear(),
    m = mes.getMonth(),
    hoje = chaveDia(new Date());
  const nome = mes.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  $("#cmes").textContent = nome[0].toUpperCase() + nome.slice(1);
  let html = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
    .map((d) => `<span class="v">${d}</span>`)
    .join("");
  html += "<span></span>".repeat(mes.getDay());
  const ultimo = new Date(ano, m + 1, 0).getDate();
  for (let d = 1; d <= ultimo; d++) {
    const k = chaveDia(new Date(ano, m, d));
    const n = mapa[k]?.length;
    html += `<button type="button" data-dia="${k}" class="${n ? "vence" : ""} ${k === hoje ? "hoje" : ""} ${k === diaSel ? "sel" : ""}" aria-label="${data(k)}${n ? ", tem produtos vencendo" : ""}"><span>${d}</span></button>`;
  }
  $("#cgrade").innerHTML = html;
  $("#cdia").innerHTML = !diaSel
    ? '<p class="v">Toque em um dia para ver o que vence nele.</p>'
    : `<h2>Vence em ${data(diaSel)}</h2>` +
      ((mapa[diaSel] || [])
        .map((i) =>
          cartao(i.p, `<div class="cheia">${esc(i.txt)}</div>`),
        )
        .join("") || "<p>Nenhum produto vence nesse dia.</p>");
}

const mudarMes = (passo) => {
  mes = new Date(mes.getFullYear(), mes.getMonth() + passo, 1);
  diaSel = null;
  desenharCalendario();
};
$("#cant").onclick = () => mudarMes(-1);
$("#cprox").onclick = () => mudarMes(1);
$("#cgrade").onclick = (e) => {
  const b = e.target.closest("[data-dia]");
  if (!b) return;
  diaSel = b.dataset.dia;
  desenharCalendario();
};
$('[data-aba="calendario"]').addEventListener("click", desenharCalendario);
if (db)
  for (const nome of ["lotes", "estoque", "produtos"])
    onSnapshot(
      collection(db, nome),
      () => setTimeout(desenharCalendario),
      () => {},
    );
