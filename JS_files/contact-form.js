document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contact-form");
  const messageHost = document.getElementById("contact-message");

  function setMessage(message, tone) {
    messageHost.className = "form-message " + tone;
    messageHost.textContent = message;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(form);
    const name = String(formData.get("name")).trim();
    const email = String(formData.get("email")).trim();
    const phone = String(formData.get("phone")).trim();
    const message = String(formData.get("message")).trim();

    if (name.length < 2) {
      setMessage("Enter your name so we know who to reply to.", "is-error");
      return;
    }

    if (!email || !email.includes("@")) {
      setMessage("Enter a valid email address.", "is-error");
      return;
    }

    if (phone && String(phone).replace(/\D/g, "").length !== 10) {
      setMessage("Phone numbers should contain 10 digits.", "is-error");
      return;
    }

    if (message.length < 20) {
      setMessage("Tell us a little more so the team can help properly.", "is-error");
      return;
    }

    window.ZoroStore.saveContactMessage({
      name: name,
      email: email,
      phone: phone,
      message: message,
    });

    form.reset();
    setMessage("Thanks. Your note was saved locally and the refreshed form validated successfully.", "is-success");
  });
});
