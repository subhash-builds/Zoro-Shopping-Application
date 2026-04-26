document.addEventListener("DOMContentLoaded", function () {
  const detailHost = document.getElementById("product-detail");
  const relatedHost = document.getElementById("related-products");
  const bannerTitle = document.getElementById("detail-banner-title");
  const params = new URLSearchParams(window.location.search);
  const productId =
    params.get("product") || window.ZoroStore.getLastViewedProduct();
  const product =
    window.ZoroStore.findProduct(productId) ||
    window.ZoroStore.findProduct(window.ZoroCatalog.defaultProductId);

  let currentImage = product.gallery[0];
  let selectedSize = product.sizes[0] || "One Size";
  let quantity = 1;

  window.ZoroStore.setLastViewedProduct(product.id);

  function renderDetail() {
    if (bannerTitle) {
      bannerTitle.textContent = product.name;
    }

    detailHost.innerHTML =
      '<div class="detail-layout">' +
      '  <section class="detail-gallery card-surface">' +
      '    <div class="thumbnail-list">' +
      product.gallery
        .map(function (image) {
          return (
            '<button class="thumbnail-button' +
            (currentImage === image ? " is-active" : "") +
            '" type="button" data-detail-image="' +
            image +
            '">' +
            '  <img src="' +
            image +
            '" alt="' +
            window.ZoroUI.escapeHtml(product.name) +
            '">' +
            "</button>"
          );
        })
        .join("") +
      "    </div>" +
      '    <div class="detail-main-image">' +
      '      <img src="' +
      currentImage +
      '" alt="' +
      window.ZoroUI.escapeHtml(product.name) +
      '">' +
      "    </div>" +
      "  </section>" +
      '  <section class="detail-panel card-surface">' +
      '    <div class="detail-panel__top">' +
      '      <div class="detail-meta">' +
      '        <span class="mini-pill">' +
      window.ZoroUI.escapeHtml(product.genderLabel) +
      "</span>" +
      '        <span class="mini-pill mini-pill--soft">' +
      window.ZoroUI.escapeHtml(product.brand) +
      "</span>" +
      "      </div>" +
      "      <h1>" +
      window.ZoroUI.escapeHtml(product.name) +
      "</h1>" +
      '      <p class="detail-copy">' +
      window.ZoroUI.escapeHtml(product.description) +
      "</p>" +
      '      <div class="price-row">' +
      '        <strong>' +
      window.ZoroUI.money(product.price) +
      "</strong>" +
      '        <span>' +
      window.ZoroUI.money(product.compareAt) +
      "</span>" +
      "      </div>" +
      '      <div class="product-card__meta">' +
      '        <span class="swatch-chip"><span class="swatch-chip__dot" style="background:' +
      product.colorHex +
      '"></span>' +
      window.ZoroUI.escapeHtml(product.colorLabel) +
      "</span>" +
      '        <span class="rating-copy">★ ' +
      product.rating.toFixed(1) +
      " curated rating</span>" +
      "      </div>" +
      "    </div>" +
      '    <section class="detail-panel__section">' +
      '      <span class="eyebrow">Choose size</span>' +
      '      <div class="size-grid">' +
      product.sizes
        .map(function (size) {
          return (
            '<button class="size-button' +
            (size === selectedSize ? " is-active" : "") +
            '" type="button" data-size="' +
            size +
            '">' +
            size +
            "</button>"
          );
        })
        .join("") +
      "      </div>" +
      "    </section>" +
      '    <section class="detail-panel__section">' +
      '      <span class="eyebrow">Quantity</span>' +
      '      <div class="qty-control">' +
      '        <button class="button button--ghost" type="button" data-qty-step="-1">−</button>' +
      '        <input type="number" min="1" max="10" value="' +
      quantity +
      '" id="detail-quantity">' +
      '        <button class="button button--ghost" type="button" data-qty-step="1">+</button>' +
      "      </div>" +
      "    </section>" +
      '    <section class="detail-panel__section inline-actions">' +
      '      <button class="button" type="button" id="detail-add-to-cart">Add to cart</button>' +
      '      <button class="button button--ghost" type="button" id="detail-buy-now">Buy now</button>' +
      "    </section>" +
      '    <section class="detail-panel__section">' +
      '      <span class="eyebrow">Why it works</span>' +
      '      <ul class="list-copy">' +
      product.bullets
        .map(function (bullet) {
          return "<li>" + window.ZoroUI.escapeHtml(bullet) + "</li>";
        })
        .join("") +
      "      </ul>" +
      "    </section>" +
      '    <section class="detail-panel__section">' +
      '      <span class="eyebrow">Product details</span>' +
      '      <div class="product-card__meta">' +
      '        <span class="mini-pill">Material: ' +
      window.ZoroUI.escapeHtml(product.material) +
      "</span>" +
      '        <span class="mini-pill">Fit: ' +
      window.ZoroUI.escapeHtml(product.fit) +
      "</span>" +
      "      </div>" +
      "    </section>" +
      "  </section>" +
      "</div>";
  }

  function renderRelated() {
    const relatedProducts = window.ZoroCatalog.products
      .filter(function (item) {
        return item.id !== product.id && item.gender === product.gender;
      })
      .slice(0, 3);

    window.ZoroUI.renderProductGrid(relatedProducts, relatedHost);
  }

  detailHost.addEventListener("click", function (event) {
    const imageButton = event.target.closest("[data-detail-image]");
    const sizeButton = event.target.closest("[data-size]");
    const qtyButton = event.target.closest("[data-qty-step]");
    const addButton = event.target.closest("#detail-add-to-cart");
    const buyNowButton = event.target.closest("#detail-buy-now");

    if (imageButton) {
      currentImage = imageButton.dataset.detailImage;
      renderDetail();
      return;
    }

    if (sizeButton) {
      selectedSize = sizeButton.dataset.size;
      renderDetail();
      return;
    }

    if (qtyButton) {
      quantity = Math.max(quantity + Number(qtyButton.dataset.qtyStep), 1);
      renderDetail();
      return;
    }

    if (addButton) {
      window.ZoroStore.addToCart(product.id, selectedSize, quantity);
      window.ZoroUI.refreshShell();
      window.ZoroUI.showToast(product.name + " added to cart.");
      return;
    }

    if (buyNowButton) {
      window.ZoroStore.addToCart(product.id, selectedSize, quantity);
      window.ZoroUI.refreshShell();
      window.location.href = "cart.html";
    }
  });

  detailHost.addEventListener("change", function (event) {
    if (event.target.id === "detail-quantity") {
      quantity = Math.max(Number(event.target.value) || 1, 1);
      renderDetail();
    }
  });

  renderDetail();
  renderRelated();
});
