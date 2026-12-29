const form = document.getElementById("unlock-form");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("password"),
    error = document.getElementById("login-error");
  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "CHECKING OUR SECRET…";
  error.textContent = "";
  try {
    const response = await fetch("/api/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: input.value }),
      credentials: "same-origin",
    });
    if (!response.ok) throw new Error("wrong");
    document.body.classList.add("unlocking");
    setTimeout(() => location.reload(), 650);
  } catch (_) {
    error.textContent =
      "Oops, My Love! That's Not the Right Password. Try Again ♡";
    input.value = "";
    input.focus();
    button.disabled = false;
    button.textContent = "UNLOCK OUR LOVE ♡";
  }
});
