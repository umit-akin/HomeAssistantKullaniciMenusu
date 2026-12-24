/* HA Hızlı Menü 1.0.0 | Global Home Assistant frontend extension.
 * No external libraries, tokens, storage, polling or network requests.
 * HA internal sidebar structure and native logout event may change in future versions.
 */
(() => {
  "use strict";

  const VERSION = "1.0.0";
  const TAG = "ha-hizli-menu";
  const ICONS = {
    profile: '<circle cx="12" cy="8" r="3.6"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
    restart: '<path d="M20 10a8 8 0 1 0-2 8l2-2m0-12v6h-6"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="3"/>',
    power: '<path d="M12 2v10m-6-7a8 8 0 1 0 12 0"/>',
    logout: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m3-12 4 4-4 4m4-4H9"/>',
    arrow: '<path d="m9 6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    alert: '<path d="M10.3 4.1 2.7 17.3A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.7L13.7 4.1a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 3v.1"/>',
    system: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 12h18M7 8h.1M7 16h.1m4 0h6"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';

  // Only these fixed action names can ever be used. No arbitrary service names from the UI.
  const actions = Object.freeze({
    restart: Object.freeze({ domain:"homeassistant", service:"restart", label:"Home Assistant'ı yeniden başlat", description:"Home Assistant kısa süreliğine çevrimdışı olacak; yeniden başladığında sayfadan tekrar bağlanabilirsin.", icon:"restart", confirm:"Yeniden başlat", danger:false }),
    stop: Object.freeze({ domain:"homeassistant", service:"stop", label:"Home Assistant'ı durdur", description:"Yalnızca Home Assistant uygulamasını durdurur. Otomasyonlar ve cihaz kontrolü çalışmaz. Yeniden başlatmak için sunucuya erişmen gerekebilir.", icon:"stop", confirm:"Home Assistant'ı durdur", danger:true }),
    shutdown: Object.freeze({ domain:"hassio", service:"host_shutdown", label:"Sunucuyu kapat", description:"Home Assistant'ın çalıştığı sistemi ve uygulamalarını kapatır. Otomasyonlar durur ve uzaktan erişim kesilir. Yeniden açmak için cihaza fiziksel erişimin veya uygun uzaktan yönetim yöntemin olmalı.", icon:"power", confirm:"Sunucuyu kapat", danger:true }),
    logout: Object.freeze({ label:"Oturumu kapat", description:"Bu tarayıcıdaki Home Assistant oturumundan çıkarsın. Home Assistant sunucusu ve otomasyonlar çalışmaya devam eder.", icon:"logout", confirm:"Oturumu kapat", danger:false })
  });

  const haRoot = () => document.querySelector("home-assistant");
  function hasService(hass, domain, service) {
    return Boolean(hass?.user?.is_admin === true &&
      typeof hass.callService === "function" &&
      Object.prototype.hasOwnProperty.call(hass.services?.[domain] || {}, service));
  }
  function allowed(hass, id, root) {
    if (!hass?.user || !actions[id]) return false;
    if (id === "logout") return typeof root?.dispatchEvent === "function" && Boolean(hass.auth);
    const a = actions[id];
    return hasService(hass, a.domain, a.service);
  }
  // Only the genuine sidebar profile link is intercepted; /profile links elsewhere are untouched.
  function profileTrigger(event) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return null;
    const path = event.composedPath?.() || [];
    if (!path.some(el => el?.localName === "ha-sidebar")) return null;
    return path.find(el => {
      if (!el || typeof el.getAttribute !== "function") return false;
      if (el.id === "sidebar-profile") return true;
      const href = el.getAttribute("href");
      if (!href) return false;
      try { const target = new URL(href, document.baseURI); return target.origin === location.origin && /^\/profile\/?$/.test(target.pathname); }
      catch { return false; }
    }) || null;
  }

  class HaHizliMenu extends HTMLElement {
    constructor() {
      super();
      this.root = this.attachShadow({mode:"open"});
      this.pending = null;
      this.busy = false;
      this.trigger = null;
      this.root.innerHTML = `
        <style>
          :host{--mm-bg:var(--card-background-color,#17242d);--mm-text:var(--primary-text-color,#e7eff3);--mm-sub:var(--secondary-text-color,#a9bbc5);--mm-accent:var(--primary-color,#36b4d6);--mm-line:var(--divider-color,#56717c44);--mm-surface:var(--secondary-background-color,#20343e);font-family:var(--primary-font-family,system-ui,-apple-system,"Segoe UI",sans-serif);color:var(--mm-text);font-size:14px}
          *{box-sizing:border-box} [hidden]{display:none!important}
          dialog{position:fixed;inset:auto;margin:0;padding:0;width:min(350px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;color:var(--mm-text);background:var(--mm-bg);border:1px solid var(--mm-line);border-radius:22px;box-shadow:0 18px 60px #0006,0 2px 10px #0002;outline:0}
          dialog::backdrop{background:#07101852;backdrop-filter:blur(2px)}
          .box{padding:14px;display:grid;gap:12px}
          .head{display:flex;gap:12px;align-items:center;padding:4px 3px 7px;min-width:0}
          .avatar{display:grid;place-items:center;flex-shrink:0;width:44px;height:44px;border-radius:15px;background:color-mix(in srgb,var(--mm-accent) 18%,var(--mm-surface));color:var(--mm-accent);font-weight:750;font-size:17px;text-transform:uppercase;letter-spacing:-.04em}
          .person{flex:1;min-width:0}.name{font-size:16px;font-weight:700;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.role{font-size:11px;color:var(--mm-sub);margin-top:3px}
          button{appearance:none;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
          button:disabled{opacity:.48;cursor:default} button:focus-visible{outline:2px solid var(--mm-accent);outline-offset:2px}
          .close{width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--mm-line);border-radius:11px;background:transparent;flex-shrink:0}.close svg{width:18px;height:18px}
          .quick{display:grid;grid-template-columns:1fr 1fr;gap:8px}
          .tile{display:flex;gap:9px;align-items:center;justify-content:center;padding:12px 7px;border:1px solid var(--mm-line);border-radius:13px;background:var(--mm-surface);font-size:13px;font-weight:640;min-height:45px}
          .tile svg{width:19px;height:19px;color:var(--mm-accent)}
          .group{display:grid;gap:6px}.group-title{font-size:11px;color:var(--mm-sub);letter-spacing:.08em;font-weight:700;text-transform:uppercase;margin:2px 4px}
          .item{display:flex;gap:11px;align-items:center;min-height:49px;width:100%;border-radius:13px;border:1px solid transparent;background:transparent;text-align:left;padding:8px 10px}
          .item:hover:not(:disabled),.tile:hover:not(:disabled),.close:hover:not(:disabled){background:color-mix(in srgb,var(--mm-accent) 12%,var(--mm-surface));border-color:color-mix(in srgb,var(--mm-accent) 34%,var(--mm-line))}
          .item .symbol{width:32px;height:32px;border-radius:10px;background:var(--mm-surface);display:grid;place-items:center;flex-shrink:0;color:var(--mm-accent)}
          .item .symbol svg{width:19px;height:19px}.item .label{flex:1;min-width:0;font-size:13px;font-weight:620}.item .detail{display:block;color:var(--mm-sub);font-size:11px;margin-top:3px;font-weight:400;line-height:1.3}
          .item .chev{width:15px;height:15px;color:var(--mm-sub);flex-shrink:0}
          .danger .symbol{color:#f19985}.separator{height:1px;background:var(--mm-line)}
          .logout{border:1px solid var(--mm-line);background:var(--mm-surface)}
          .info{padding:9px 10px;background:var(--mm-surface);border:1px solid var(--mm-line);border-radius:11px;font-size:11px;color:var(--mm-sub);line-height:1.4}
          .confirm{display:grid;gap:13px;padding:4px}.confirm-mark{display:grid;place-items:center;width:46px;height:46px;border-radius:15px;background:var(--mm-surface);color:var(--mm-accent)}.confirm-mark.danger{color:#f19985}.confirm-mark svg{width:24px;height:24px}
          .confirm-title{font-size:19px;font-weight:700;margin:0;letter-spacing:-.02em}.confirm-desc{font-size:13px;color:var(--mm-sub);line-height:1.55;margin:0}
          .confirm-actions{display:grid;grid-template-columns:1fr 1.3fr;gap:8px}.confirm-actions button{min-height:43px;padding:10px 8px;border-radius:12px;border:1px solid var(--mm-line);background:var(--mm-surface);font-weight:650;font-size:12px}.confirm-actions .execute{background:var(--mm-accent);color:var(--text-primary-color,#fff);border-color:transparent}.confirm-actions .execute.danger{background:#ac3e31;color:white}
          .message{font-size:12px;line-height:1.5;margin:0;padding:10px;border-radius:10px;border:1px solid var(--mm-line);color:var(--mm-text);background:var(--mm-surface)}.message.error{color:var(--error-color,#db6557)}
          @media(prefers-reduced-motion:no-preference){dialog[open]{animation:menu-in .16s ease-out}@keyframes menu-in{from{opacity:.2;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}}
          @media(max-width:380px){.box{padding:12px}.confirm-actions{grid-template-columns:1fr}.tile{font-size:12px}}
        </style>
        <dialog aria-labelledby="mm-title">
          <section class="box">
            <header class="head">
              <div class="avatar" aria-hidden="true">HA</div>
              <div class="person"><div id="mm-title" class="name">Home Assistant</div><div class="role"></div></div>
              <button type="button" class="close" aria-label="Menüyü kapat">${icon("close")}</button>
            </header>
            <div class="main">
              <div class="quick">
                <button type="button" class="tile profile">${icon("profile")}<span>Profil</span></button>
                <button type="button" class="tile system">${icon("settings")}<span>Sistem</span></button>
              </div>
            </div>
            <div class="group power-group" hidden>
              <div class="group-title">Güç</div>
              <button type="button" class="item" data-action="restart"><span class="symbol">${icon("restart")}</span><span class="label">Yeniden başlat<span class="detail">Home Assistant</span></span><span class="chev">${icon("arrow")}</span></button>
              <button type="button" class="item danger" data-action="stop"><span class="symbol">${icon("stop")}</span><span class="label">Home Assistant'ı durdur<span class="detail">Yalnızca uygulama</span></span><span class="chev">${icon("arrow")}</span></button>
              <button type="button" class="item danger" data-action="shutdown"><span class="symbol">${icon("power")}</span><span class="label">Sunucuyu kapat<span class="detail">Tüm HA sistemi</span></span><span class="chev">${icon("arrow")}</span></button>
              <div class="info no-services" hidden>Güç işlemleri bu kurulumda erişilebilir değil.</div>
            </div>
            <div class="session-group"><button type="button" class="item logout" data-action="logout"><span class="symbol">${icon("logout")}</span><span class="label">Oturumu kapat<span class="detail">Bu tarayıcıdan çıkış</span></span><span class="chev">${icon("arrow")}</span></button></div>
            <section class="confirm" hidden>
              <div class="confirm-mark">${icon("alert")}</div><h2 class="confirm-title"></h2><p class="confirm-desc"></p>
              <div class="confirm-actions"><button type="button" class="back">Vazgeç</button><button type="button" class="execute"></button></div>
            </section>
            <p class="message" role="status" aria-live="polite" hidden></p>
          </section>
        </dialog>`;
      this.$ = sel => this.root.querySelector(sel);
      this.dialog = this.$("dialog");
      this.$(".close").addEventListener("click", () => this.close());
      this.$(".profile").addEventListener("click", () => this.navigate("/profile"));
      this.$(".system").addEventListener("click", () => {if(haRoot()?.hass?.user?.is_admin === true) this.navigate("/config/system");});
      for(const b of this.root.querySelectorAll("[data-action]"))
        b.addEventListener("click", () => this.ask(b.dataset.action));
      this.$(".back").addEventListener("click", () => this.cancel());
      this.$(".execute").addEventListener("click", () => this.execute());
      this.dialog.addEventListener("cancel", e => {e.preventDefault();if(this.pending&&!this.busy)this.cancel();else this.close();});
      this.dialog.addEventListener("click", e => {if(e.target === this.dialog)this.close();});
      this.dialog.addEventListener("close", () => this.trigger?.focus?.({preventScroll:true}));
      this.resize = () => { if(this.dialog.open)this.position(); };
      window.addEventListener("resize", this.resize);
    }

    open(anchor) {
      const root = haRoot(), hass = root?.hass;
      if (!hass?.user || typeof this.dialog.showModal !== "function") return false;
      this.trigger = anchor;
      if(this.dialog.open) return true;
      // Active operations are not retried by reopening the menu.
      if(this.busy) return false;
      this.pending = null; this.status("");
      this.populate(hass,root); this.showMain();
      this.dialog.showModal(); this.position();
      this.$(".profile").focus({preventScroll:true}); return true;
    }

    position() {
      const width = Math.min(350, window.innerWidth - 24);
      const rect = this.trigger?.getBoundingClientRect?.();
      const left = Math.max(12, Math.min(rect?.left ?? 12, window.innerWidth - width - 12));
      const desiredHeight = Math.min(470, window.innerHeight - 24);
      const bottom = rect && rect.top > desiredHeight + 12 ? Math.max(12, window.innerHeight - rect.top + 8) : 12;
      Object.assign(this.dialog.style,{left:left+"px",bottom:bottom+"px",maxHeight:Math.max(80,window.innerHeight-bottom-12)+"px"});
    }

    populate(hass, root) {
      const name = hass.user.name || "Home Assistant";
      this.$(".name").textContent = name;
      this.$(".avatar").textContent = name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]||"").join("").toLocaleUpperCase("tr-TR") || "HA";
      const admin = hass.user.is_admin === true;
      this.$(".role").textContent = admin ? "Yönetici" : "Kullanıcı";
      this.$(".system").hidden = !admin;
      this.$(".power-group").hidden = !admin;
      let count=0;
      for (const id of ["restart","stop","shutdown"]) {
        const b = this.$('[data-action="'+id+'"]');
        const can = allowed(hass,id,root);
        b.hidden=!can;
        b.disabled=!can;
        if(can)count++;
      }
      this.$(".no-services").hidden = count > 0;
      this.$('[data-action="logout"]').disabled = !allowed(hass,"logout",root);
      this.$('[data-action="logout"]').title = allowed(hass,"logout",root) ? "" : "Oturum bilgisi hazır değil. Profil sayfasından çıkış yapabilirsin.";
    }

    showMain() {
      this.$(".main").hidden=false;this.$(".session-group").hidden=false;this.$(".confirm").hidden=true;
      this.$(".power-group").hidden=haRoot()?.hass?.user?.is_admin!==true;
    }
    close() {
      // A running call cannot be cancelled merely by hiding the UI.
      if(this.dialog.open)this.dialog.close();
      if(!this.busy)this.pending=null;
    }
    navigate(path) { this.close(); window.location.assign(path); }
    status(message,error=false) {
      const e=this.$(".message");e.textContent=message;e.hidden=!message;e.classList.toggle("error",error);
    }

    ask(id) {
      const root=haRoot(), hass=root?.hass, a=actions[id];
      if(this.busy||!a||!allowed(hass,id,root))return;
      this.pending={id,user:hass.user.id,root};
      this.$(".main").hidden=true;this.$(".power-group").hidden=true;this.$(".session-group").hidden=true;this.$(".confirm").hidden=false;
      this.$(".confirm-mark").innerHTML=icon(a.icon);this.$(".confirm-mark").classList.toggle("danger",a.danger===true);
      this.$(".confirm-title").textContent=a.label;this.$(".confirm-desc").textContent=a.description;
      const btn=this.$(".execute");btn.textContent=a.confirm;btn.classList.toggle("danger",a.danger===true);btn.disabled=false;
      this.$(".back").disabled=false;this.status("");this.$(".back").focus({preventScroll:true});
    }
    cancel() {
      if(this.busy)return;this.pending=null;this.status("");
      const root=haRoot();if(root?.hass?.user)this.populate(root.hass,root);
      this.showMain();this.$(".profile").focus({preventScroll:true});
    }

    async execute() {
      const p=this.pending,root=haRoot(),hass=root?.hass;
      if(this.busy||!p)return;
      if(p.root!==root||p.user!==hass?.user?.id||!allowed(hass,p.id,root)) {
        this.cancel();this.status("İşlem yapılamadı. Oturum veya yetki değişmiş olabilir.",true);return;
      }
      this.pending=null;this.busy=true;
      this.$(".execute").disabled=true;this.$(".back").disabled=true;
      const a=actions[p.id];
      try {
        if(p.id==="logout") {
          // Same event handled by Home Assistant's own auth mixin.
          root.dispatchEvent(new CustomEvent("hass-logout",{bubbles:true,composed:true}));
          this.close();
          return;
        }
        this.status("Komut Home Assistant'a gönderiliyor…");
        await hass.callService(a.domain,a.service,{});
        this.showMain();
        this.status("Komut kabul edildi. İşlem nedeniyle bağlantı kesilebilir.");
      } catch (err) {
        this.showMain();
        // A disconnect during a power action does not tell us whether it completed.
        this.status("İşlem sonucu doğrulanamadı. Bağlantıyı ve sistem durumunu kontrol et; komutu hemen tekrarlama.",true);
      } finally {this.busy=false;this.$(".execute").disabled=false;this.$(".back").disabled=false;}
    }
  }

  if(typeof module !== "undefined" && module.exports) module.exports={actions,hasService,allowed,profileTrigger,HaHizliMenu};
  if(typeof window === "undefined" || typeof document === "undefined" || !window.customElements) return;
  if(!customElements.get(TAG))customElements.define(TAG,HaHizliMenu);
  if(window.__haHizliMenuVersion) return;
  window.__haHizliMenuVersion=VERSION;
  // Capture at document level to work through Home Assistant shadow roots without polling.
  document.addEventListener("click",event=>{
    const trigger=profileTrigger(event);
    if(!trigger || !haRoot()?.hass?.user || !document.body) return;
    try {
      let menu=document.querySelector(TAG);
      if(!menu){menu=document.createElement(TAG);document.body.append(menu);}
      if(menu.open(trigger)){event.preventDefault();event.stopImmediatePropagation();}
    } catch(err) { console.warn("[HA Hızlı Menü] Profil bağlantısı normal açılacak.",err); }
  },true);
})();
