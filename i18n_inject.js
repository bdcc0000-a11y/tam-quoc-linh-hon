<script>
/* ===== VI/EN localization layer (CrazyGames English requirement) ===== */
(function(){
  var DICT = __I18N_DICT__;
  Object.assign(DICT, {"Cung Binh":"Archer","Kiếm Binh":"Swordsman","Thương Binh":"Spearman","Kỵ Binh":"Cavalry","Hổ Báo Kỵ":"Tiger Leopard Cavalry","Vô Đương Phi Binh":"Peerless Flying Cavalry","Dame Kim":"Metal Damage","Xem Intro":"Watch Intro","Hồn:":"Soul:","Duyên đội ta":"Our team bond","Duyên:":"Bond:"});
  Object.assign(DICT, {"BẠCH VŨ":"BACH VU","QUAN VŨ":"GUAN YU","HỒNG DIỆP":"HONG DIEP","MỘC":"WOOD","THỦY":"WATER","HỎA":"FIRE","THỔ":"EARTH","PHONG":"WIND","LÍNH:":"TROOP:","BẠCH SHIELD":"WHITE SHIELD","BẠCH GIÁP":"WHITE-ARMORED","HỔ BÁO":"TIGER LEOPARD","Dame AoE":"AoE Damage"});
  var KEYS = Object.keys(DICT).sort(function(a,b){return b.length-a.length;});
  var KEY_RE = new RegExp(KEYS.filter(function(k){return k.length>=2;})
    .map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("|"), "g");
  var VN_RE = /[àáâãèéêìíòóôõùúýăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
  var cache = new Map();
  var lang = null;
  try { lang = localStorage.getItem("tqlh_lang"); } catch(e){}
  if (lang !== "vi" && lang !== "en")
    lang = (navigator.language || "en").toLowerCase().indexOf("vi") === 0 ? "vi" : "en";

  function translate(text){
    if (lang !== "en" || !text || typeof text !== "string") return text;
    if (!VN_RE.test(text) && !/Cung Binh|Xem Intro|Dame Kim/.test(text)) return text;
    if (cache.has(text)) return cache.get(text);
    var out = text;
    var trimmed = text.trim();
    if (DICT[trimmed]) {
      out = text.replace(trimmed, DICT[trimmed]);
    } else {
      out = out.replace(KEY_RE, function(m){ return DICT[m] || m; });
    }
    cache.set(text, out);
    return out;
  }

  var originals = new WeakMap();
  function translateNode(node){
    if (node.nodeType === 3) {
      var pn = node.parentNode && node.parentNode.nodeName;
      if (pn === "SCRIPT" || pn === "STYLE" || node.nodeValue.length > 2000) return;
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      var orig = originals.get(node);
      var next = lang === "en" ? translate(orig) : orig;
      if (node.nodeValue !== next) node.nodeValue = next;
    } else if (node.nodeType === 1) {
      ["title","placeholder","alt"].forEach(function(attr){
        if (node.hasAttribute && node.hasAttribute(attr)) {
          var key = node.getAttribute(attr);
          var store = originals.get(node) || {};
          if (!(attr in store)) { store[attr] = key; originals.set(node, store); }
          var origA = store[attr];
          node.setAttribute(attr, lang === "en" ? translate(origA) : origA);
        }
      });
    }
  }
  function translateTree(root){
    if (!root) return;
    translateNode(root);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = walker.nextNode())) translateNode(n);
  }

  var applying = false;
  function applyLang(){
    applying = true;
    document.documentElement.lang = lang;
    document.title = lang === "en"
      ? "Three Kingdoms Soul Guardians — Match-3 2v2"
      : "Tam Quốc Linh Hồn v2 (khiên giáp TKGO) - Xếp Kim Cương 2vs2";
    translateTree(document.body);
    var btn = document.getElementById("langToggleBtn");
    if (btn) btn.textContent = lang === "en" ? "🌐 VI" : "🌐 EN";
    applying = false;
  }

  var observer = new MutationObserver(function(mutations){
    if (applying || lang !== "en") return;
    applying = true;
    mutations.forEach(function(m){
      if (m.type === "characterData") translateNode(m.target);
      m.addedNodes && m.addedNodes.forEach(function(n){ translateTree(n); });
    });
    applying = false;
  });

  /* Canvas text (floaters, banners drawn on canvas) */
  var CtxProto = (typeof CanvasRenderingContext2D !== "undefined") ? CanvasRenderingContext2D.prototype : null;
  if (CtxProto) ["fillText","strokeText"].forEach(function(fn){
    var orig = CtxProto[fn];
    CtxProto[fn] = function(text){
      var args = Array.prototype.slice.call(arguments);
      if (typeof args[0] === "string") args[0] = translate(args[0]);
      return orig.apply(this, args);
    };
  });
  if (CtxProto) {
    var origMeasure = CtxProto.measureText;
    CtxProto.measureText = function(text){
      return origMeasure.call(this, typeof text === "string" ? translate(text) : text);
    };
  }

  function init(){
    var btn = document.createElement("button");
    btn.id = "langToggleBtn";
    btn.textContent = lang === "en" ? "🌐 VI" : "🌐 EN";
    btn.title = "Language / Ngôn ngữ";
    btn.style.cssText = "position:fixed;top:8px;right:8px;z-index:9999;background:rgba(15,23,42,.9);" +
      "color:#fde047;border:1px solid #eab308;border-radius:999px;padding:6px 12px;" +
      "font:800 12px system-ui;cursor:pointer;min-height:34px";
    btn.onclick = function(){
      lang = lang === "en" ? "vi" : "en";
      try { localStorage.setItem("tqlh_lang", lang); } catch(e){}
      cache.clear();
      applyLang();
    };
    document.body.appendChild(btn);
    applyLang();
    observer.observe(document.body, {childList:true, subtree:true, characterData:true});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
</script>
