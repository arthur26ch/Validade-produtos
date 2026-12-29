import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  writeBatch,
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
P = [];
const dados = (p) => ({
  c: p.c,
  n: p.n,
  t: p.t,
  v: p.v || null,
  img: p.img || "",
});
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
  if (!p.f || !p.v) return null;
  const d = new Date(p.f + "T12:00");
  d.setDate(d.getDate() + p.v);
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
  const n = (k) => P.filter((p) => info(p)?.s === k).length;
  $("#st").innerHTML = [
    ["", "Todos os produtos", P.length],
    ["bad", "Vencidos", n("bad")],
    ["warn", "Vencem em até 5 dias", n("warn")],
    ["good", "Dentro da validade", n("good")],
  ]
    .map(
      (x) =>
        `<button data-s="${x[0]}" class="${sit === x[0] ? "on" : ""}">${x[1]}: ${x[2]}</button>`,
    )
    .join("");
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
      (!sit || info(p)?.s === sit) &&
      norm(p.n + " " + p.c).includes(q),
  );
  if (o) L.sort((a, b) => !a.v - !b.v || o * (a.v - b.v));
  $("#n").textContent = L.length + (L.length === 1 ? " produto" : " produtos");
  const row = (p) => {
    const i = info(p);
    return `<div class="i" data-o="${p.id}"><div class="d ${p.t}">${p.v || "?"}<small>${p.v ? (p.v === 1 ? "dia" : "dias") : "definir"}</small></div>
<button class="f" data-f="${p.id}" aria-label="${p.img ? "Trocar" : "Adicionar"} foto de ${esc(p.n)}">${p.img ? `<img src="${esc(p.img)}" alt="">` : '<span class="ad">+ foto</span>'}</button>
<div><button class="nm" data-o="${p.id}">${esc(p.n)}</button><div class="t ${p.t}">${T[p.t]}${o ? ", " + esc(p.c) : ""}</div><div class="v ${i ? i.s : ""}">${i ? i.txt + ". " + i.r : p.v ? "Toque para informar a fabricação" : "Validade não informada"}</div></div>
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
  } else f.c.value = cat;
  $("#dlg").showModal();
}
function perguntar(m, fn) {
  $("#cm").textContent = m;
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
    (p.v ? "Dura " + p.v + " dias." : "Validade não informada.");
  $("#dimg").hidden = !p.img;
  if (p.img) $("#dimg").src = p.img;
  $("#df").textContent = p.img ? "Trocar foto" : "Adicionar foto";
  $("#dr").hidden = !p.img;
  $("#fab").value = p.f || "";
  const i = info(p);
  $("#dv").className = i ? i.s : "";
  $("#dv").textContent = i
    ? i.txt + ". " + i.r + "."
    : p.v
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
      k = Math.min(1, 360 / Math.max(b.width, b.height)),
      c = document.createElement("canvas");
    c.width = b.width * k;
    c.height = b.height * k;
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(b, 0, 0, c.width, c.height);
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
  const p = { ...sel, id: Date.now(), n: sel.n + " (cópia)", f: "" };
  P.push(p);
  save();
  draw();
  $("#det").close();
  abrir(p);
};
$("#st").onclick = (e) => {
  const k = e.target.dataset.s;
  if (k !== undefined) {
    sit = k;
    draw();
    animar();
  }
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
          remoto[d.id] = JSON.stringify(dados(p));
          p.f = F[d.id] || "";
          return p;
        })
        .sort((a, b) => a.id - b.id);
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
