document.addEventListener("DOMContentLoaded", function () {
  const cartHost = document.getElementById("cart-root");
  const recommendationsHost = document.getElementById("cart-recommendations");

  function renderRecommendations() {
    const products = window.ZoroCatalog.featuredIds
      .map(function (id) {
        return window.ZoroStore.findProduct(id);
      })
      .filter(Boolean)
      .slice(0, 3);

    if (recommendationsHost) {
      window.ZoroUI.renderProductGrid(products, recommendationsHost, {
        showAddButton: true,
      });
    }
  }

  function renderCart() {
    const items = window.ZoroStore.getCartItemsDetailed();
    const totals = window.ZoroStore.calculateTotals(items);

    if (!items.length) {
      cartHost.innerHTML =
        '<div class="empty-state card-surface">' +
        "  <h2>Your cart is ready for a better edit</h2>" +
        '  <p class="empty-copy">Nothing is in the bag yet. Browse the upgraded catalog, filter by gender, brand, color, and price, then come back when something fits the mood.</p>' +
        '  <a class="button" href="ecommerce-price-men.html">Shop the catalog</a>' +
        "</div>";
      renderRecommendations();
      return;
    }

    cartHost.innerHTML =
      '<div class="cart-layout">' +
      '  <section class="cart-panel card-surface">' +
      '    <div class="section-heading">' +
      '      <div><span class="eyebrow">Your bag</span><h2>' +
      totals.itemCount +
      " pieces selected</h2></div>" +
      '      <a class="button button--ghost" href="ecommerce-price-men.html">Continue shopping</a>' +
      "    </div>" +
      '    <div class="cart-stack">' +
      items
        .map(function (item) {
          return (
            '<article class="cart-line">' +
            '  <div class="cart-line__left">' +
            '    <div class="cart-line__thumb"><img src="' +
            item.product.image +
            '" alt="' +
            window.ZoroUI.escapeHtml(item.product.name) +
            '"></div>' +
            '    <div class="cart-line__copy">' +
            "      <h3>" +
            window.ZoroUI.escapeHtml(item.product.name) +
            "</h3>" +
            '      <p class="checkout-item__copy">' +
            window.ZoroUI.escapeHtml(item.product.brand) +
            " · " +
            window.ZoroUI.escapeHtml(item.size) +
            " · " +
            window.ZoroUI.escapeHtml(item.product.colorLabel) +
            "</p>" +
            '      <strong>' +
            window.ZoroUI.money(item.product.price) +
            "</strong>" +
            "    </div>" +
            "  </div>" +
            '  <div class="inline-actions">' +
            '    <div class="qty-control">' +
            '      <button class="button button--ghost" type="button" data-line-step="' +
            item.lineId +
            '" data-step="-1">−</button>' +
            '      <input type="number" min="1" max="10" value="' +
            item.quantity +
            '" data-line-input="' +
            item.lineId +
            '">' +
            '      <button class="button button--ghost" type="button" data-line-step="' +
            item.lineId +
            '" data-step="1">+</button>' +
            "    </div>" +
            '    <button class="button button--ghost" type="button" data-remove-line="' +
            item.lineId +
            '">Remove</button>' +
            "  </div>" +
            "</article>"
          );
        })
        .join("") +
      "    </div>" +
      "  </section>" +
      '  <aside class="cart-summary card-surface">' +
      '    <div class="summary-stack">' +
      "      <h2>Summary</h2>" +
      '      <div class="summary-line"><span>Subtotal</span><span>' +
      window.ZoroUI.money(totals.subtotal) +
      "</span></div>" +
      '      <div class="summary-line"><span>Delivery</span><span>' +
      (totals.shipping ? window.ZoroUI.money(totals.shipping) : "Included") +
      "</span></div>" +
      '      <div class="summary-line"><span>Automatic savings</span><span>−' +
      window.ZoroUI.money(totals.discount) +
      "</span></div>" +
      '      <div class="summary-line summary-line--total"><span>Total</span><span>' +
      window.ZoroUI.money(totals.total) +
      "</span></div>" +
      '      <a class="button" href="payment.html">Proceed to checkout</a>' +
      '      <p class="field-hint">Orders above ₹1,200 qualify for included delivery. Cart totals stay in sync with quantity changes.</p>' +
      "    </div>" +
      "  </aside>" +
      "</div>";

    renderRecommendations();
  }

  cartHost.addEventListener("click", function (event) {
    const lineStep = event.target.closest("[data-line-step]");
    const removeButton = event.target.closest("[data-remove-line]");

    if (lineStep) {
      const lineId = lineStep.dataset.lineStep;
      const input = cartHost.querySelector('[data-line-input="' + lineId + '"]');
      const nextQuantity = Math.max((Number(input.value) || 1) + Number(lineStep.dataset.step), 1);
      window.ZoroStore.updateCartItem(lineId, nextQuantity);
      window.ZoroUI.refreshShell();
      renderCart();
      return;
    }

    if (removeButton) {
      window.ZoroStore.removeCartItem(removeButton.dataset.removeLine);
      window.ZoroUI.refreshShell();
      window.ZoroUI.showToast("Item removed from cart.");
      renderCart();
    }
  });

  cartHost.addEventListener("change", function (event) {
    const lineInput = event.target.closest("[data-line-input]");
    if (!lineInput) {
      return;
    }

    window.ZoroStore.updateCartItem(
      lineInput.dataset.lineInput,
      Math.max(Number(lineInput.value) || 1, 1)
    );
    window.ZoroUI.refreshShell();
    renderCart();
  });

  renderCart();
});
