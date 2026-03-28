// WriteZen AI — Popup Script

document.addEventListener("DOMContentLoaded", () => {
  const inputText = document.getElementById("input-text");
  const resultBox = document.getElementById("result-box");
  const status = document.getElementById("status");
  const btnRephrase = document.getElementById("btn-rephrase");
  const btnGrammar = document.getElementById("btn-grammar");
  const btnEmail = document.getElementById("btn-email");

  let selectedMode = "standard";

  // Mode selector
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".mode-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedMode = btn.dataset.mode;
    });
  });

  function showStatus(msg, type = "") {
    status.textContent = msg;
    status.className = `status ${type}`;
  }

  function showResult(text) {
    resultBox.textContent = text;
    resultBox.classList.add("visible");
  }

  function setLoading(btn, loading) {
    btn.disabled = loading;
    if (loading) {
      btn.dataset.originalText = btn.textContent;
      btn.textContent = "⏳ Processing...";
    } else {
      btn.textContent = btn.dataset.originalText || btn.textContent;
    }
  }

  // Try to get selected text from active tab
  async function getActiveTabText() {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => window.getSelection()?.toString() || "",
      });
      return results[0]?.result || "";
    } catch {
      return "";
    }
  }

  // Auto-fill with selected text
  getActiveTabText().then((text) => {
    if (text.trim()) {
      inputText.value = text;
      showStatus("Selected text loaded from page", "success");
    }
  });

  // Rephrase
  btnRephrase.addEventListener("click", async () => {
    const text = inputText.value.trim();
    if (!text) return showStatus("Please enter some text", "error");

    setLoading(btnRephrase, true);
    showStatus("Rephrasing...");

    try {
      const response = await chrome.runtime.sendMessage({
        type: "REPHRASE",
        text,
        mode: selectedMode,
      });

      if (response.success) {
        showResult(response.data.rephrased);
        showStatus("Rephrased successfully!", "success");
      } else {
        showStatus("Error: " + response.error, "error");
      }
    } catch (err) {
      showStatus("Connection error. Is the app running?", "error");
    }

    setLoading(btnRephrase, false);
  });

  // Grammar
  btnGrammar.addEventListener("click", async () => {
    const text = inputText.value.trim();
    if (!text) return showStatus("Please enter some text", "error");

    setLoading(btnGrammar, true);
    showStatus("Checking grammar...");

    try {
      const response = await chrome.runtime.sendMessage({
        type: "GRAMMAR_CHECK",
        text,
      });

      if (response.success) {
        const matches = response.data.matches || [];
        if (matches.length === 0) {
          showResult("✅ No grammar issues found!");
          showStatus("Your text looks great!", "success");
        } else {
          const report = matches
            .map(
              (m, i) =>
                `${i + 1}. ${m.message}${m.replacements.length > 0 ? ` → ${m.replacements[0].value}` : ""}`
            )
            .join("\n");
          showResult(report);
          showStatus(`Found ${matches.length} issue(s)`, "error");
        }
      } else {
        showStatus("Error: " + response.error, "error");
      }
    } catch (err) {
      showStatus("Connection error. Is the app running?", "error");
    }

    setLoading(btnGrammar, false);
  });

  // Email Reply
  btnEmail.addEventListener("click", async () => {
    const text = inputText.value.trim();
    if (!text) return showStatus("Please enter an email to reply to", "error");

    setLoading(btnEmail, true);
    showStatus("Generating reply...");

    try {
      const response = await chrome.runtime.sendMessage({
        type: "EMAIL_REPLY",
        text,
        mode: "professional",
      });

      if (response.success) {
        showResult(response.data.reply);
        showStatus("Reply generated!", "success");
      } else {
        showStatus("Error: " + response.error, "error");
      }
    } catch (err) {
      showStatus("Connection error. Is the app running?", "error");
    }

    setLoading(btnEmail, false);
  });

  // Copy result on click
  resultBox.addEventListener("click", async () => {
    const text = resultBox.textContent;
    if (text) {
      await navigator.clipboard.writeText(text);
      showStatus("Copied to clipboard!", "success");
    }
  });
});
