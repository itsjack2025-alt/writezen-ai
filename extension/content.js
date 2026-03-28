// WriteZen AI — Content Script (Polished)
// Intelligent injection with deduplication, hover tooltip, and Gmail AI reply

(function () {
  "use strict";

  const ATTR = "data-writezen";
  const API = "http://localhost:3000";

  // ── Rewrite via background ────────────────────────────
  async function callAI(text, mode = "standard") {
    try {
      const response = await chrome.runtime.sendMessage({
        type: "REPHRASE",
        text,
        mode,
      });
      if (response && response.success) return response.data;
      return { rephrased: text };
    } catch {
      // Fallback: direct fetch
      try {
        const res = await fetch(`${API}/api/rephrase`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, mode }),
        });
        return await res.json();
      } catch {
        return { rephrased: text };
      }
    }
  }

  // ── Create floating AI button ─────────────────────────
  function createButton(el) {
    if (el.getAttribute(ATTR)) return;
    el.setAttribute(ATTR, "true");

    const btn = document.createElement("button");
    btn.className = "writezen-trigger";
    btn.innerHTML = "✨";
    btn.title = "Rewrite with AI";
    btn.style.display = "none";

    // Tooltip on hover
    btn.addEventListener("mouseenter", () => {
      btn.title = "Rewrite with AI";
    });

    // Show on focus
    el.addEventListener("focus", () => {
      btn.style.display = "flex";
      positionBtn(btn, el);
    });

    el.addEventListener("blur", () => {
      setTimeout(() => {
        if (!btn.matches(":hover")) btn.style.display = "none";
      }, 300);
    });

    btn.addEventListener("mouseleave", () => {
      if (document.activeElement !== el) btn.style.display = "none";
    });

    // Click → rewrite
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const text = el.value !== undefined ? el.value : el.innerText;
      if (!text.trim()) return;

      btn.innerHTML = "⏳";
      btn.disabled = true;
      btn.style.opacity = "0.7";

      const data = await callAI(text);

      if (data.rephrased) {
        if (el.value !== undefined) {
          el.value = data.rephrased;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        } else {
          // contenteditable — use execCommand for undo support
          el.focus();
          document.execCommand("selectAll", false, null);
          document.execCommand("insertText", false, data.rephrased);
        }
      }

      btn.innerHTML = "✨";
      btn.disabled = false;
      btn.style.opacity = "1";
    });

    // Insert into DOM
    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.display = "inline";
    wrapper.appendChild(btn);
    el.parentNode.insertBefore(wrapper, el.nextSibling);
  }

  function positionBtn(btn, el) {
    const rect = el.getBoundingClientRect();
    btn.style.position = "fixed";
    btn.style.top = `${rect.top + 8}px`;
    btn.style.left = `${rect.right - 40}px`;
    btn.style.zIndex = "2147483647";
  }

  // ── Google Docs Detection ─────────────────────────────
  function detectDocs() {
    const editor = document.querySelector(".kix-appview-editor");
    if (editor && !editor.getAttribute(ATTR)) {
      editor.setAttribute(ATTR, "true");
      console.log("WriteZen AI: Google Docs detected");
    }
  }

  // ── Gmail AI Reply ────────────────────────────────────
  function injectGmail() {
    if (window.location.hostname !== "mail.google.com") return;

    const boxes = document.querySelectorAll(
      '[role="textbox"][aria-label*="Message"]'
    );

    boxes.forEach((box) => {
      if (box.getAttribute(ATTR)) return;
      box.setAttribute(ATTR, "true");

      const btn = document.createElement("button");
      btn.className = "writezen-gmail-btn";
      btn.id = "writezen-gmail-" + Math.random().toString(36).slice(2, 8);
      btn.innerHTML = "✨ AI Reply";

      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const text = box.innerText;
        if (!text.trim()) return;

        btn.innerHTML = "⏳ Writing...";
        btn.disabled = true;

        try {
          const response = await chrome.runtime.sendMessage({
            type: "EMAIL_REPLY",
            text,
            mode: "professional",
          });

          if (response && response.success && response.data.reply) {
            box.focus();
            document.execCommand("selectAll", false, null);
            document.execCommand("insertText", false, response.data.reply);
          }
        } catch (err) {
          console.error("WriteZen Gmail error:", err);
        }

        btn.innerHTML = "✨ AI Reply";
        btn.disabled = false;
      });

      const container = box.closest(".Am") || box.parentNode;
      if (container) {
        container.style.position = "relative";
        container.appendChild(btn);
      }
    });
  }

  // ── Scan & inject ─────────────────────────────────────
  function scan() {
    document
      .querySelectorAll('textarea, input[type="text"], [contenteditable="true"]')
      .forEach(createButton);
    detectDocs();
    injectGmail();
  }

  // Initial + observe
  scan();

  const observer = new MutationObserver(() => scan());
  observer.observe(document.body, { childList: true, subtree: true });
})();
