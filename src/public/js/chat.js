// Character counter for the message textarea (new.ejs / edit.ejs)
const messageBox = document.getElementById("message");
const messageCount = document.getElementById("message-count");
if (messageBox && messageCount) {
  function updateCount() {
    messageCount.textContent = messageBox.value.length + " / 1000";
  }
  messageBox.addEventListener("input", updateCount);
  updateCount();
}

// Delete confirmation (index.ejs) — kept in an external file so Helmet's
// Content-Security-Policy allows it (inline handlers/scripts are blocked).
document.querySelectorAll(".delete-form").forEach(function (form) {
  form.addEventListener("submit", function (event) {
    if (!confirm("Delete this message? This cannot be undone.")) {
      event.preventDefault();
    }
  });
});
