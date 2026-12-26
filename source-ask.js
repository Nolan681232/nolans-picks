/* =========================================================
   WHERE DID YOU FIND THIS?
   The first time a visitor clicks a product, ask once, then
   open the link the same way the button already does.
   The answer is remembered in this browser (localStorage).

   RECORDING ANSWERS
   This site has no analytics and no backend. Answers are
   emailed through FormSubmit, the same free service the
   review form uses. Visitors do not log in. Set
   SOURCE_ENDPOINT back to "" to keep asking without sending.

   The first time, FormSubmit emails a confirmation link.
   After that is clicked, each answer arrives as email
   with:
     source       Instagram, YouTube, Facebook,
                  Family or friend, Google, Other, or Skipped
     product      product name
     product_url  the link they were opening
     page         the page URL, including the section
     section      the section id, such as christmas-guide

   A plain FormSubmit URL (without /ajax/) also works.
   The product link opens before this request is sent, and
   the request is not awaited, so a failure or a slow
   response never keeps the shopper waiting.
   ========================================================= */
(function () {
  const SOURCE_ENDPOINT = "https://formsubmit.co/ajax/nolangoldenchest@gmail.com";
  const STORAGE_KEY = "nolans-picks-where-found";
  const SOURCES = ["Instagram", "YouTube", "Facebook", "Family or friend", "Google", "Other"];

  const prints = !!document.querySelector(".brand-mark");
  if (prints) document.documentElement.classList.add("source-ask-prints");

  const style = document.createElement("style");
  style.textContent = [
    ".source-ask{position:absolute;z-index:5;left:12px;right:12px;bottom:12px;box-sizing:border-box;max-height:min(420px,calc(100vh - 24px));overflow:auto;overscroll-behavior:contain;scroll-margin:80px;padding:14px 14px 10px;border:2px solid #4f8a80;border-radius:18px;background:#fffdf8;color:#1f4f49;font-family:inherit;line-height:1.35;box-shadow:0 16px 36px rgba(36,67,63,.24);animation:source-ask-in .16s ease-out}",
    ".source-ask-title{margin:0 40px 10px 0;font-weight:900;font-size:1.05rem;color:#1f4f49}",
    ".source-choices{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".source-choice{appearance:none;-webkit-appearance:none;font:inherit;font-weight:800;font-size:.95rem;line-height:1.2;color:#1f4f49;background:#f7e3b8;border:0;border-radius:999px;min-height:44px;padding:8px 10px;cursor:pointer}",
    ".source-choice:hover,.source-choice:focus-visible{background:#f3d48a}",
    ".source-x{position:absolute;top:6px;right:6px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;border-radius:999px;background:transparent;color:#3d5e59;font:inherit;font-size:1.6rem;line-height:1;cursor:pointer}",
    ".source-x:hover,.source-x:focus-visible{background:#e6f1ee}",
    ".source-skip{display:block;width:100%;margin-top:4px;min-height:44px;padding:8px;border:0;background:transparent;color:#3d5e59;font:inherit;font-weight:800;text-decoration:underline;text-underline-offset:3px;cursor:pointer}",
    ".source-ask:focus{outline:none}",
    ".source-ask:focus-visible,.source-ask button:focus-visible{outline:3px solid #4f8a80;outline-offset:2px}",
    ".card.source-asking{position:relative;outline:3px solid #4f8a80;outline-offset:3px}",
    "html.source-ask-prints .card.source-asking{outline-color:#9aebff}",
    ".source-ask-prints{background:#0c2136;color:#e8f1f8;border-color:#9aebff;box-shadow:0 12px 32px rgba(0,0,0,.35)}",
    ".source-ask-prints .source-ask-title{color:#e8f1f8}",
    ".source-ask-prints .source-choice{background:transparent;color:#9aebff;box-shadow:inset 0 0 0 1.5px rgba(154,235,255,.5)}",
    ".source-ask-prints .source-choice:hover,.source-ask-prints .source-choice:focus-visible{background:rgba(154,235,255,.12)}",
    ".source-ask-prints .source-x,.source-ask-prints .source-skip{color:#c5d4e4}",
    ".source-ask-prints .source-x:hover,.source-ask-prints .source-x:focus-visible{background:rgba(154,235,255,.12)}",
    ".source-ask-prints:focus-visible,.source-ask-prints button:focus-visible{outline-color:#9aebff}",
    ".source-ask .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}",
    "@keyframes source-ask-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
    "@media (prefers-reduced-motion:reduce){.source-ask{animation:none}}"
  ].join("");
  document.head.appendChild(style);

  let remembered = false;
  let popup = null;
  let currentAnchor = null;
  let currentCard = null;
  let hostRestore = null;
  let finishing = false;

  function alreadyAsked() {
    if (remembered) return true;
    try {
      return localStorage.getItem(STORAGE_KEY) != null;
    } catch (err) {
      remembered = true;
      return true;
    }
  }

  function remember(answer) {
    remembered = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        answer: answer,
        at: new Date().toISOString()
      }));
    } catch (err) {}
  }

  function productName(anchor) {
    const card = anchor.closest(".card");
    const nameEl = card && card.querySelector(".name, h2");
    if (!nameEl) return "";
    return nameEl.textContent.replace(/\s+/g, " ").trim();
  }

  function record(answer, anchor) {
    const endpoint = String(SOURCE_ENDPOINT || "").trim();
    if (!endpoint) return;
    const sectionEl = anchor.closest("section");
    const payload = {
      source: answer,
      product: productName(anchor),
      product_url: anchor.href,
      page: location.href,
      section: sectionEl && sectionEl.id ? sectionEl.id : "",
      _subject: "Nolan's Picks: where did you find this?",
      _template: "table",
      _captcha: "false"
    };
    try {
      const ajax = /\/ajax\//.test(endpoint);
      const opts = ajax
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload),
            keepalive: true,
            credentials: "omit"
          }
        : {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
            body: new URLSearchParams(payload).toString(),
            keepalive: true,
            mode: "no-cors",
            credentials: "omit"
          };
      // Not awaited. A hung or failed request must not delay follow().
      fetch(endpoint, opts).catch(function () {});
    } catch (err) {}
  }

  function isProductLink(anchor) {
    if (!anchor || anchor.tagName !== "A") return false;
    if (!anchor.closest(".card")) return false;
    if (!anchor.classList.contains("btn") && !anchor.classList.contains("thumb")) return false;
    const href = anchor.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#") return false;
    return true;
  }

  function restoreHost() {
    if (!hostRestore) return;
    hostRestore.host.style.position = hostRestore.position;
    hostRestore = null;
  }

  function hostFor(anchor) {
    return anchor.closest(".card-body") || anchor.closest(".card") || document.body;
  }

  function closePopup() {
    if (currentCard) currentCard.classList.remove("source-asking");
    currentCard = null;
    currentAnchor = null;
    restoreHost();
    if (popup) {
      popup.remove();
      popup = null;
    }
  }

  function follow(anchor) {
    const blank = (anchor.getAttribute("target") || "").toLowerCase() === "_blank";
    if (blank) {
      // Answer buttons are a separate click from the product link, and a
      // scripted click() on that link does not open it. Open the same URL
      // in a new tab while this tap still counts as a user gesture.
      // noopener matches rel="noopener" on the product links. Chrome returns
      // null for that even when the tab opened, so don't also click the link.
      window.open(anchor.href, "_blank", "noopener");
      return;
    }
    location.assign(anchor.href);
  }

  function choose(answer) {
    if (finishing || !currentAnchor) return;
    finishing = true;
    const anchor = currentAnchor;
    popup.querySelectorAll("button").forEach(function (button) { button.disabled = true; });
    remember(answer);
    closePopup();
    follow(anchor);
    record(answer, anchor);
    finishing = false;
  }

  function dismiss() {
    if (finishing) return;
    const anchor = currentAnchor;
    closePopup();
    if (anchor && anchor.focus) {
      try { anchor.focus({ preventScroll: true }); } catch (err) { anchor.focus(); }
    }
  }

  function createPopup() {
    const node = document.createElement("div");
    node.className = "source-ask" + (prints ? " source-ask-prints" : "");
    node.setAttribute("role", "dialog");
    node.setAttribute("aria-modal", "false");
    node.setAttribute("aria-labelledby", "source-ask-title");
    node.setAttribute("aria-describedby", "source-ask-hint");
    node.tabIndex = -1;

    const title = document.createElement("p");
    title.id = "source-ask-title";
    title.className = "source-ask-title";
    title.textContent = "Where did you find this item?";

    const hint = document.createElement("p");
    hint.id = "source-ask-hint";
    hint.className = "sr-only";
    hint.textContent = "Choosing an answer or Skip opens the product. This is only asked once.";

    const choices = document.createElement("div");
    choices.className = "source-choices";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "Where you found this item");
    SOURCES.forEach(function (label) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "source-choice";
      button.textContent = label;
      button.addEventListener("click", function () { choose(label); });
      choices.appendChild(button);
    });

    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "source-skip";
    skip.textContent = "Skip";
    skip.addEventListener("click", function () { choose("Skipped"); });

    const close = document.createElement("button");
    close.type = "button";
    close.className = "source-x";
    close.setAttribute("aria-label", "Skip and continue");
    close.textContent = "\u00d7";
    close.addEventListener("click", function () { choose("Skipped"); });

    node.append(title, hint, choices, skip, close);
    return node;
  }

  function openAsk(anchor) {
    if (!popup) popup = createPopup();
    const card = anchor.closest(".card");
    const host = hostFor(anchor);
    if (currentCard && currentCard !== card) currentCard.classList.remove("source-asking");
    if (!hostRestore || hostRestore.host !== host) {
      restoreHost();
      if (host !== document.body && getComputedStyle(host).position === "static") {
        hostRestore = { host: host, position: host.style.position };
        host.style.position = "relative";
      }
    }
    popup.style.visibility = "hidden";
    if (popup.parentElement !== host) host.appendChild(popup);
    currentAnchor = anchor;
    currentCard = card;
    if (card) card.classList.add("source-asking");
    popup.style.visibility = "visible";
    ensureVisible();
    try { popup.focus({ preventScroll: true }); } catch (err) { popup.focus(); }
  }

  function ensureVisible() {
    if (!popup) return;
    const margin = 12;
    const rect = popup.getBoundingClientRect();
    const vh = document.documentElement.clientHeight || window.innerHeight;
    let delta = 0;
    if (rect.height + margin * 2 >= vh) delta = rect.top - margin;
    else if (rect.top < margin) delta = rect.top - margin;
    else if (rect.bottom > vh - margin) delta = rect.bottom - (vh - margin);
    if (Math.abs(delta) < 1) return;
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollBy(0, delta);
    root.style.scrollBehavior = previous;
  }

  function anchorVisible(anchor) {
    return !!(anchor && anchor.isConnected && anchor.getClientRects().length);
  }

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented) return;
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest && event.target.closest("a");
    if (!isProductLink(anchor)) {
      if (popup && !popup.contains(event.target)) dismiss();
      return;
    }
    if (alreadyAsked()) return;
    event.preventDefault();
    openAsk(anchor);
  }, true);

  document.addEventListener("keydown", function (event) {
    if (!popup || event.key !== "Escape") return;
    event.preventDefault();
    choose("Skipped");
  });

  window.addEventListener("hashchange", function () {
    if (currentAnchor && !anchorVisible(currentAnchor)) dismiss();
  });
  window.addEventListener("resize", ensureVisible);
})();
