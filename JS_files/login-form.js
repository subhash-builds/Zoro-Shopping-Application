document.addEventListener("DOMContentLoaded", function () {
  const authRoot = document.getElementById("auth-root");
  const auth = window.ZoroStore.getAuth();
  let mode = "signin";

  function renderLoggedIn() {
    authRoot.innerHTML =
      '<section class="auth-card card-surface">' +
      "  <span class=\"eyebrow\">Welcome back</span>" +
      "  <h2>You are already signed in</h2>" +
      '  <p class="lead-copy">Your local account for this storefront is active, so you can keep browsing, add to cart, and move through checkout without losing state.</p>' +
      '  <div class="inline-actions">' +
      '    <a class="button" href="ecommerce.html">Go to home</a>' +
      '    <button class="button button--ghost" id="auth-signout" type="button">Sign out</button>' +
      "  </div>" +
      "</section>";

    const signOutButton = document.getElementById("auth-signout");
    signOutButton.addEventListener("click", function () {
      window.ZoroStore.signOut();
      window.ZoroUI.refreshShell();
      window.location.reload();
    });
  }

  function renderForms() {
    authRoot.innerHTML =
      '<section class="auth-card card-surface">' +
      '  <div class="toggle-row" id="auth-toggle">' +
      '    <button type="button" data-mode="signin" class="' +
      (mode === "signin" ? "is-active" : "") +
      '">Sign in</button>' +
      '    <button type="button" data-mode="signup" class="' +
      (mode === "signup" ? "is-active" : "") +
      '">Create account</button>' +
      "  </div>" +
      '  <div class="section" style="padding:20px 0 0;">' +
      "    <span class=\"eyebrow\">Local account</span>" +
      "    <h2>" +
      (mode === "signin" ? "Sign in to continue" : "Create your account") +
      "</h2>" +
      '    <p class="lead-copy">' +
      (mode === "signin"
        ? "Use the account you created in this browser. It keeps your cart and checkout flow feeling connected."
        : "Sign up once in this browser and the storefront will remember your name, email, cart, and saved address.") +
      "</p>" +
      "  </div>" +
      '  <div id="auth-message" class="form-message"></div>' +
      '  <form id="signin-form" class="form-stack" style="' +
      (mode === "signin" ? "" : "display:none;") +
      '">' +
      '    <div class="field"><label for="signin-email">Email</label><input id="signin-email" name="email" type="email" required></div>' +
      '    <div class="field"><label for="signin-password">Password</label><input id="signin-password" name="password" type="password" required></div>' +
      '    <button class="button" type="submit">Sign in</button>' +
      "  </form>" +
      '  <form id="signup-form" class="form-stack" style="' +
      (mode === "signup" ? "" : "display:none;") +
      '">' +
      '    <div class="field"><label for="signup-name">Full name</label><input id="signup-name" name="name" required></div>' +
      '    <div class="field"><label for="signup-email">Email</label><input id="signup-email" name="email" type="email" required></div>' +
      '    <div class="field-grid">' +
      '      <div class="field"><label for="signup-password">Password</label><input id="signup-password" name="password" type="password" minlength="8" required></div>' +
      '      <div class="field"><label for="signup-confirm">Confirm password</label><input id="signup-confirm" name="confirmPassword" type="password" minlength="8" required></div>' +
      "    </div>" +
      '    <button class="button" type="submit">Create account</button>' +
      "  </form>" +
      "</section>";

    const toggle = document.getElementById("auth-toggle");
    const messageHost = document.getElementById("auth-message");
    const signInForm = document.getElementById("signin-form");
    const signUpForm = document.getElementById("signup-form");

    function setMessage(message, tone) {
      messageHost.className = "form-message " + tone;
      messageHost.textContent = message;
    }

    toggle.addEventListener("click", function (event) {
      const button = event.target.closest("[data-mode]");
      if (!button) {
        return;
      }
      mode = button.dataset.mode;
      renderForms();
    });

    signInForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(signInForm);
      const result = window.ZoroStore.authenticate(
        String(formData.get("email")),
        String(formData.get("password"))
      );

      if (!result.ok) {
        setMessage(result.message, "is-error");
        return;
      }

      window.ZoroUI.refreshShell();
      window.location.href = "ecommerce.html";
    });

    signUpForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(signUpForm);
      const password = String(formData.get("password"));
      const confirmPassword = String(formData.get("confirmPassword"));

      if (password !== confirmPassword) {
        setMessage("Passwords need to match before we can create the account.", "is-error");
        return;
      }

      if (password.length < 8) {
        setMessage("Use at least 8 characters for the password.", "is-error");
        return;
      }

      const result = window.ZoroStore.registerUser({
        name: String(formData.get("name")),
        email: String(formData.get("email")),
        password: password,
      });

      if (!result.ok) {
        setMessage(result.message, "is-error");
        return;
      }

      window.ZoroUI.refreshShell();
      window.location.href = "ecommerce.html";
    });
  }

  if (auth.loggedIn) {
    renderLoggedIn();
  } else {
    renderForms();
  }
});
