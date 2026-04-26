(function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value || 0);
  }

  function capitalise(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function getPage() {
    return document.body.dataset.page || "";
  }

  function getNavMarkup() {
    const page = getPage();
    const nav = [
      { label: "Home", href: "home.html", key: "home" },
      { label: "Products", href: "catalog.html", key: "catalog" },
      { label: "About", href: "about.html", key: "about" },
      { label: "Contact", href: "contact.html", key: "contact" },
    ];

    return nav
      .map(function (item) {
        const active = page === item.key ? " is-active" : "";
        return (
          '<a class="site-nav__link' +
          active +
          '" href="' +
          item.href +
          '">' +
          item.label +
          "</a>"
        );
      })
      .join("");
  }

  function renderHeader() {
    const auth = window.ZoroStore.getAuth();
    const cartCount = window.ZoroStore.getCartCount();
    const host = document.getElementById("site-header");

    if (!host) {
      return;
    }

    host.innerHTML =
      '<header class="site-header">' +
      '  <div class="shell site-header__inner">' +
      '    <a class="brand-lockup" href="home.html">' +
      '      <img class="brand-lockup__logo" src="Images/zoro-shopping-logo.png" alt="Zoro Shopping logo">' +
      '      <span class="brand-lockup__copy">' +
      '        <span class="brand-lockup__kicker">Zoro Shopping</span>' +
      '        <span class="brand-lockup__title">Modern Wardrobe, Warm Energy</span>' +
      "      </span>" +
      "    </a>" +
      '    <nav class="site-nav">' +
      getNavMarkup() +
      "    </nav>" +
      '    <div class="site-actions">' +
      '      <a class="site-actions__cart" href="cart.html">Cart <span class="cart-count">' +
      cartCount +
      "</span></a>" +
      (auth.loggedIn
        ? '      <span class="site-actions__greeting">Hi, ' +
          escapeHtml(auth.name.split(" ")[0]) +
          "</span>" +
          '      <button class="site-actions__button site-actions__button--ghost" type="button" data-action="signout">Sign out</button>'
        : '      <a class="site-actions__button" href="account.html">Sign in</a>') +
      '      <button class="mobile-toggle" type="button" aria-label="Open navigation" data-mobile-open>' +
      '        <span></span><span></span><span></span>' +
      "      </button>" +
      "    </div>" +
      "  </div>" +
      '  <div class="mobile-panel" id="mobile-panel">' +
      '    <div class="shell mobile-panel__content">' +
      '      <div class="mobile-panel__top">' +
      '        <span class="mobile-panel__title">Navigate</span>' +
      '        <button class="mobile-panel__close" type="button" data-mobile-close aria-label="Close navigation">&times;</button>' +
      "      </div>" +
      '      <div class="mobile-panel__links">' +
      getNavMarkup() +
      '        <a class="site-nav__link" href="cart.html">Cart (' +
      cartCount +
      ")</a>" +
      (auth.loggedIn
        ? '<button class="mobile-panel__auth" type="button" data-action="signout">Sign out</button>'
        : '<a class="mobile-panel__auth" href="account.html">Sign in</a>') +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      '  <button class="mobile-overlay" type="button" data-mobile-close aria-label="Close navigation"></button>' +
      "</header>";
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) {
      return;
    }

    host.innerHTML =
      '<footer class="site-footer">' +
      '  <div class="shell site-footer__grid">' +
      '    <div>' +
      '      <p class="site-footer__eyebrow">Zoro Shopping</p>' +
      '      <h2 class="site-footer__title">A calmer way to shop for fashion.</h2>' +
      '      <p class="site-footer__copy">Thoughtful edits, balanced color stories, and a smoother client-side buying journey.</p>' +
      "    </div>" +
      '    <div class="site-footer__column">' +
      '      <span class="site-footer__heading">Browse</span>' +
      '      <a href="catalog.html?gender=men">Men</a>' +
      '      <a href="catalog.html?gender=women">Women</a>' +
      '      <a href="catalog.html?gender=kids">Kids</a>' +
      "    </div>" +
      '    <div class="site-footer__column">' +
      '      <span class="site-footer__heading">Company</span>' +
      '      <a href="about.html">About us</a>' +
      '      <a href="contact.html">Contact</a>' +
      '      <a href="cart.html">Cart</a>' +
      "    </div>" +
      '    <div class="site-footer__column">' +
      '      <span class="site-footer__heading">Assurance</span>' +
      '      <span>Responsive storefront</span>' +
      '      <span>Local cart and checkout</span>' +
      '      <span>Accurate client-side filters</span>' +
      "    </div>" +
      "  </div>" +
      '  <div class="shell site-footer__bottom">' +
      '    <span>&copy; <span id="footer-year"></span> Zoro Shopping</span>' +
      '    <span>Designed for a premium static-web experience.</span>' +
      "  </div>" +
      "</footer>";

    const year = document.getElementById("footer-year");
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

  function showToast(message, tone) {
    const host = document.getElementById("toast-root");
    if (!host) {
      return;
    }

    const toast = document.createElement("div");
    toast.className = "toast-card" + (tone ? " toast-card--" + tone : "");
    toast.textContent = message;
    host.appendChild(toast);

    window.setTimeout(function () {
      toast.classList.add("is-visible");
    }, 20);

    window.setTimeout(function () {
      toast.classList.remove("is-visible");
      window.setTimeout(function () {
        toast.remove();
      }, 220);
    }, 2800);
  }

  function renderStars(rating) {
    const fullStars = Math.round(rating);
    let stars = "";
    for (let index = 0; index < 5; index += 1) {
      stars += index < fullStars ? "★" : "☆";
    }
    return stars;
  }

  function renderProductCard(product, options) {
    const config = Object.assign(
      {
        showAddButton: true,
      },
      options || {}
    );

    return (
      '<article class="product-card card-surface">' +
      '  <a class="product-card__image" href="product-details.html?product=' +
      product.id +
      '" data-product-link="' +
      product.id +
      '">' +
      '    <img src="' +
      product.image +
      '" alt="' +
      escapeHtml(product.name) +
      '">' +
      "  </a>" +
      '  <div class="product-card__content">' +
      '    <div class="product-card__pills">' +
      '      <span class="mini-pill">' +
      escapeHtml(product.genderLabel) +
      "</span>" +
      '      <span class="mini-pill mini-pill--soft">' +
      escapeHtml(product.brand) +
      "</span>" +
      "    </div>" +
      '    <h3 class="product-card__title"><a href="product-details.html?product=' +
      product.id +
      '" data-product-link="' +
      product.id +
      '">' +
      escapeHtml(product.name) +
      "</a></h3>" +
      '    <p class="product-card__subtitle">' +
      escapeHtml(product.subtitle) +
      "</p>" +
      '    <div class="product-card__meta">' +
      '      <span class="swatch-chip"><span class="swatch-chip__dot" style="background:' +
      product.colorHex +
      '"></span>' +
      escapeHtml(product.colorLabel) +
      "</span>" +
      '      <span class="rating-copy">' +
      renderStars(product.rating) +
      " " +
      product.rating.toFixed(1) +
      "</span>" +
      "    </div>" +
      '    <div class="price-row">' +
      '      <strong>' +
      money(product.price) +
      "</strong>" +
      '      <span>' +
      money(product.compareAt) +
      "</span>" +
      "    </div>" +
      '    <div class="product-card__actions">' +
      '      <a class="button button--ghost" href="product-details.html?product=' +
      product.id +
      '" data-product-link="' +
      product.id +
      '">View</a>' +
      (config.showAddButton
        ? '      <button class="button" type="button" data-add-to-cart="' +
          product.id +
          '">Add to cart</button>'
        : "") +
      "    </div>" +
      "  </div>" +
      "</article>"
    );
  }

  function renderProductGrid(products, target, options) {
    target.innerHTML = products.map(function (product) {
      return renderProductCard(product, options);
    }).join("");
  }

  function setMobileState(isOpen) {
    document.body.classList.toggle("nav-open", Boolean(isOpen));
  }

  function attachShellEvents() {
    document.addEventListener("click", function (event) {
      const openButton = event.target.closest("[data-mobile-open]");
      const closeButton = event.target.closest("[data-mobile-close]");
      const signOutButton = event.target.closest("[data-action='signout']");
      const addToCartButton = event.target.closest("[data-add-to-cart]");
      const productLink = event.target.closest("[data-product-link]");

      if (openButton) {
        setMobileState(true);
      }

      if (closeButton) {
        setMobileState(false);
      }

      if (productLink) {
        window.ZoroStore.setLastViewedProduct(productLink.dataset.productLink);
      }

      if (signOutButton) {
        window.ZoroStore.signOut();
        showToast("You have been signed out.");
        renderHeader();
        if (getPage() === "login") {
          window.location.href = "home.html";
        }
      }

      if (addToCartButton) {
        const productId = addToCartButton.dataset.addToCart;
        const product = window.ZoroStore.addToCart(productId, null, 1);
        if (product) {
          renderHeader();
          showToast(product.name + " added to cart.");
        }
      }
    });
  }

  function initShell() {
    renderHeader();
    renderFooter();
    attachShellEvents();
  }

  window.ZoroUI = {
    money: money,
    capitalise: capitalise,
    escapeHtml: escapeHtml,
    renderProductCard: renderProductCard,
    renderProductGrid: renderProductGrid,
    showToast: showToast,
    refreshShell: renderHeader,
  };

  document.addEventListener("DOMContentLoaded", initShell);
})();
