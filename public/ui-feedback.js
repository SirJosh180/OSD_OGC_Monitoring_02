// Shared, non-blocking feedback helpers: toasts and an accessible confirm dialog.
// Replaces window.alert/window.confirm so messages match the app's look, can be
// read by screen readers, and never freeze the page.

let toastRegion = null;

function getToastRegion() {
  if (toastRegion && document.body.contains(toastRegion)) return toastRegion;
  toastRegion = document.createElement("div");
  toastRegion.className = "ui-toast-region";
  toastRegion.setAttribute("role", "status");
  toastRegion.setAttribute("aria-live", "polite");
  document.body.appendChild(toastRegion);
  return toastRegion;
}

/**
 * Show a short message in the corner of the screen.
 * @param {string} message
 * @param {{ type?: "success" | "error" | "info", duration?: number }} [options]
 */
export function toast(message, { type = "info", duration } = {}) {
  const region = getToastRegion();
  const item = document.createElement("div");
  item.className = `ui-toast ui-toast-${type}`;
  if (type === "error") item.setAttribute("role", "alert");

  const text = document.createElement("span");
  text.className = "ui-toast-text";
  text.textContent = String(message || "");

  const close = document.createElement("button");
  close.type = "button";
  close.className = "ui-toast-close";
  close.setAttribute("aria-label", "Dismiss message");
  close.textContent = "×";

  item.append(text, close);
  region.appendChild(item);

  const remove = () => {
    item.classList.add("is-leaving");
    setTimeout(() => item.remove(), 200);
  };
  close.addEventListener("click", remove);
  setTimeout(remove, duration ?? (type === "error" ? 8000 : 4000));
  return remove;
}

/**
 * Ask the user to confirm an action. Resolves true when confirmed.
 * @param {{ title?: string, message: string, confirmText?: string, cancelText?: string, danger?: boolean }} options
 * @returns {Promise<boolean>}
 */
export function confirmDialog({
  title = "Please confirm",
  message = "",
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
} = {}) {
  return new Promise((resolve) => {
    const previousFocus = document.activeElement;
    const overlay = document.createElement("div");
    overlay.className = "ui-dialog-overlay";

    const dialog = document.createElement("div");
    dialog.className = "ui-dialog";
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    const titleId = `ui-dialog-title-${Date.now()}`;
    const descId = `${titleId}-desc`;
    dialog.setAttribute("aria-labelledby", titleId);
    dialog.setAttribute("aria-describedby", descId);

    const heading = document.createElement("h2");
    heading.id = titleId;
    heading.className = "ui-dialog-title";
    heading.textContent = title;

    const body = document.createElement("p");
    body.id = descId;
    body.className = "ui-dialog-message";
    body.textContent = message;

    const actions = document.createElement("div");
    actions.className = "ui-dialog-actions";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "ghost";
    cancelButton.textContent = cancelText;

    const confirmButton = document.createElement("button");
    confirmButton.type = "button";
    confirmButton.className = danger ? "primary ui-dialog-danger" : "primary";
    confirmButton.textContent = confirmText;

    actions.append(cancelButton, confirmButton);
    dialog.append(heading, body, actions);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    document.body.classList.add("ui-dialog-open");

    const finish = (result) => {
      document.removeEventListener("keydown", onKeyDown, true);
      overlay.remove();
      document.body.classList.remove("ui-dialog-open");
      if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
      resolve(result);
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish(false);
        return;
      }
      if (event.key === "Tab") {
        // Keep focus inside the dialog.
        const focusable = [cancelButton, confirmButton];
        const index = focusable.indexOf(document.activeElement);
        event.preventDefault();
        const next = event.shiftKey ? (index <= 0 ? focusable.length - 1 : index - 1) : (index + 1) % focusable.length;
        focusable[next].focus();
      }
    };

    cancelButton.addEventListener("click", () => finish(false));
    confirmButton.addEventListener("click", () => finish(true));
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) finish(false);
    });
    document.addEventListener("keydown", onKeyDown, true);

    // Destructive actions start on Cancel so Enter does not delete by accident.
    (danger ? cancelButton : confirmButton).focus();
  });
}

/**
 * Show a message on a form's status line and lock the submit button while busy.
 * @param {HTMLElement | null} element the form's .form-status element
 * @param {string} message
 * @param {"busy" | "success" | "error" | "info"} [tone]
 */
export function setFormStatus(element, message, tone = "info") {
  if (!element) return;
  element.textContent = message || "";
  element.classList.remove("is-busy", "is-success", "is-error", "is-info");
  if (message) element.classList.add(`is-${tone}`);

  const form = element.closest("form");
  const submit = form?.querySelector("button[type='submit']");
  if (submit && !submit.dataset.readOnly) {
    const busy = tone === "busy";
    submit.disabled = busy;
    submit.classList.toggle("is-loading", busy);
    submit.setAttribute("aria-busy", busy ? "true" : "false");
  }

  clearTimeout(element._statusTimer);
  if (tone === "success") {
    element._statusTimer = setTimeout(() => setFormStatus(element, "", "info"), 6000);
  }
}

/**
 * Highlight every invalid field when a form is submitted, instead of only the
 * first one the browser points at, and say how many need attention.
 * @param {HTMLFormElement | null} form
 * @param {HTMLElement | null} statusElement
 */
export function enhanceFormValidation(form, statusElement) {
  if (!form) return;
  let reported = false;
  form.addEventListener(
    "invalid",
    () => {
      form.classList.add("was-validated");
      if (reported) return;
      reported = true;
      // Count after the browser has flagged every field in this submit attempt.
      setTimeout(() => {
        reported = false;
        const invalidCount = form.querySelectorAll(":invalid:not(fieldset)").length;
        const radioGroups = new Set(
          [...form.querySelectorAll("input[type='radio']:invalid")].map((input) => input.name)
        );
        const count =
          invalidCount - form.querySelectorAll("input[type='radio']:invalid").length + radioGroups.size;
        if (count > 0) {
          setFormStatus(
            statusElement,
            count === 1 ? "1 required field still needs to be filled in." : `${count} required fields still need to be filled in.`,
            "error"
          );
        }
      }, 0);
    },
    true
  );
  form.addEventListener("input", () => {
    if (form.classList.contains("was-validated") && !form.querySelector(":invalid")) {
      setFormStatus(statusElement, "", "info");
    }
  });
  form.addEventListener("reset", () => form.classList.remove("was-validated"));
}

if (typeof window !== "undefined") {
  window.UIFeedback = { toast, confirmDialog, setFormStatus, enhanceFormValidation };
}
