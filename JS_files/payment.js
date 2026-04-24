document.addEventListener("DOMContentLoaded", function () {
  const checkoutHost = document.getElementById("checkout-root");
  const auth = window.ZoroStore.getAuth();
  const savedAddress = window.ZoroStore.getAddress();

  function getDefaultAddress() {
    return Object.assign({}, savedAddress, {
      fullName: savedAddress.fullName || auth.name || "",
      email: savedAddress.email || auth.email || "",
    });
  }

  function renderEmpty() {
    checkoutHost.innerHTML =
      '<div class="empty-state card-surface">' +
      "  <h2>Your checkout is empty</h2>" +
      '  <p class="empty-copy">Add a few pieces to the cart before moving to delivery and payment. The refreshed checkout reads directly from shared cart state.</p>' +
      '  <a class="button" href="ecommerce-price-men.html">Back to products</a>' +
      "</div>";
  }

  function renderSuccess(order) {
    checkoutHost.innerHTML =
      '<div class="empty-state card-surface">' +
      "  <h2>Order placed successfully</h2>" +
      '  <p class="empty-copy">Your order <strong>' +
      order.id +
      "</strong> is confirmed. We also stored the delivery details locally so the next checkout is faster.</p>" +
      '  <div class="inline-actions">' +
      '    <a class="button" href="ecommerce.html">Return home</a>' +
      '    <a class="button button--ghost" href="ecommerce-price-men.html">Keep browsing</a>' +
      "  </div>" +
      "</div>";
  }

  function renderCheckout() {
    const items = window.ZoroStore.getCartItemsDetailed();
    const totals = window.ZoroStore.calculateTotals(items);

    if (!items.length) {
      renderEmpty();
      return;
    }

    const address = getDefaultAddress();

    checkoutHost.innerHTML =
      '<div class="checkout-layout">' +
      '  <section class="checkout-panel card-surface">' +
      '    <div class="section-heading">' +
      '      <div><span class="eyebrow">Checkout</span><h2>Delivery and payment</h2></div>' +
      "    </div>" +
      '    <form id="checkout-form" class="form-stack">' +
      '      <div id="checkout-message" class="form-message"></div>' +
      '      <div class="field-grid">' +
      '        <div class="field"><label for="fullName">Full name</label><input id="fullName" name="fullName" value="' +
      window.ZoroUI.escapeHtml(address.fullName) +
      '" required></div>' +
      '        <div class="field"><label for="phone">Phone</label><input id="phone" name="phone" value="' +
      window.ZoroUI.escapeHtml(address.phone) +
      '" required></div>' +
      "      </div>" +
      '      <div class="field-grid">' +
      '        <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" value="' +
      window.ZoroUI.escapeHtml(address.email) +
      '" required></div>' +
      '        <div class="field"><label for="pincode">Pincode</label><input id="pincode" name="pincode" value="' +
      window.ZoroUI.escapeHtml(address.pincode) +
      '" required></div>' +
      "      </div>" +
      '      <div class="field"><label for="addressLine">Address</label><textarea id="addressLine" name="addressLine" required>' +
      window.ZoroUI.escapeHtml(address.addressLine) +
      "</textarea></div>" +
      '      <div class="field-grid">' +
      '        <div class="field"><label for="city">City</label><input id="city" name="city" value="' +
      window.ZoroUI.escapeHtml(address.city) +
      '" required></div>' +
      '        <div class="field"><label for="state">State</label><input id="state" name="state" value="' +
      window.ZoroUI.escapeHtml(address.state) +
      '" required></div>' +
      "      </div>" +
      '      <div class="field"><label for="landmark">Landmark (optional)</label><input id="landmark" name="landmark" value="' +
      window.ZoroUI.escapeHtml(address.landmark) +
      '"></div>' +
      '      <section class="payment-methods">' +
      '        <article class="payment-option is-active" data-payment-card="upi">' +
      '          <div class="payment-option__header">' +
      "            <strong>UPI</strong>" +
      '            <label><input type="radio" name="paymentMethod" value="UPI" checked> Recommended</label>' +
      "          </div>" +
      '          <div class="payment-option__body">' +
      '            <div class="field"><label for="upiId">UPI ID</label><input id="upiId" name="upiId" placeholder="name@bank"></div>' +
      "          </div>" +
      "        </article>" +
      '        <article class="payment-option" data-payment-card="card">' +
      '          <div class="payment-option__header">' +
      "            <strong>Card</strong>" +
      '            <label><input type="radio" name="paymentMethod" value="Card"> Credit / Debit</label>' +
      "          </div>" +
      '          <div class="payment-option__body">' +
      '            <div class="field"><label for="cardNumber">Card number</label><input id="cardNumber" name="cardNumber" placeholder="1234 5678 9012 3456"></div>' +
      '            <div class="field-grid">' +
      '              <div class="field"><label for="expiry">Expiry</label><input id="expiry" name="expiry" placeholder="MM/YY"></div>' +
      '              <div class="field"><label for="cvv">CVV</label><input id="cvv" name="cvv" placeholder="123"></div>' +
      "            </div>" +
      "          </div>" +
      "        </article>" +
      '        <article class="payment-option" data-payment-card="cod">' +
      '          <div class="payment-option__header">' +
      "            <strong>Cash on delivery</strong>" +
      '            <label><input type="radio" name="paymentMethod" value="Cash on Delivery"> Pay at the door</label>' +
      "          </div>" +
      '          <div class="payment-option__body">' +
      '            <p class="field-hint">Cash on delivery stays available for orders under ₹10,000 in this demo checkout.</p>' +
      "          </div>" +
      "        </article>" +
      "      </section>" +
      '      <button class="button" type="submit">Place order</button>' +
      "    </form>" +
      "  </section>" +
      '  <aside class="checkout-summary card-surface">' +
      '    <div class="summary-stack">' +
      "      <h2>Order summary</h2>" +
      '      <div class="checkout-stack">' +
      items
        .map(function (item) {
          return (
            '<article class="checkout-item">' +
            '  <div class="checkout-item__left">' +
            '    <div class="checkout-item__thumb"><img src="' +
            item.product.image +
            '" alt="' +
            window.ZoroUI.escapeHtml(item.product.name) +
            '"></div>' +
            '    <div class="checkout-item__copy">' +
            "      <h3>" +
            window.ZoroUI.escapeHtml(item.product.name) +
            "</h3>" +
            "      <p>" +
            item.quantity +
            " × " +
            window.ZoroUI.escapeHtml(item.size) +
            " · " +
            window.ZoroUI.escapeHtml(item.product.brand) +
            "</p>" +
            "    </div>" +
            "  </div>" +
            '  <strong>' +
            window.ZoroUI.money(item.product.price * item.quantity) +
            "</strong>" +
            "</article>"
          );
        })
        .join("") +
      "      </div>" +
      '      <div class="summary-line"><span>Subtotal</span><span>' +
      window.ZoroUI.money(totals.subtotal) +
      "</span></div>" +
      '      <div class="summary-line"><span>Delivery</span><span>' +
      (totals.shipping ? window.ZoroUI.money(totals.shipping) : "Included") +
      "</span></div>" +
      '      <div class="summary-line"><span>Savings</span><span>−' +
      window.ZoroUI.money(totals.discount) +
      "</span></div>" +
      '      <div class="summary-line summary-line--total"><span>Pay now</span><span>' +
      window.ZoroUI.money(totals.total) +
      "</span></div>" +
      '      <p class="field-hint">This improved checkout is fully client-side, but the address, payment choice, and order snapshot stay connected across the app.</p>' +
      "    </div>" +
      "  </aside>" +
      "</div>";

    const form = document.getElementById("checkout-form");
    const paymentOptions = Array.from(
      checkoutHost.querySelectorAll(".payment-option")
    );
    const paymentRadios = Array.from(
      checkoutHost.querySelectorAll('input[name="paymentMethod"]')
    );
    const messageHost = document.getElementById("checkout-message");

    function setMessage(message, tone) {
      messageHost.className = "form-message " + tone;
      messageHost.textContent = message;
    }

    function paymentCardKey(method) {
      if (method === "Cash on Delivery") {
        return "cod";
      }
      return method.toLowerCase();
    }

    paymentRadios.forEach(function (radio) {
      radio.addEventListener("change", function () {
        paymentOptions.forEach(function (option) {
          option.classList.toggle(
            "is-active",
            option.dataset.paymentCard === paymentCardKey(radio.value)
          );
        });
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(form);
      const paymentMethod = formData.get("paymentMethod");
      const phone = String(formData.get("phone")).replace(/\D/g, "");
      const pincode = String(formData.get("pincode")).replace(/\D/g, "");

      if (phone.length !== 10) {
        setMessage("Enter a valid 10-digit phone number.", "is-error");
        return;
      }

      if (pincode.length !== 6) {
        setMessage("Enter a valid 6-digit pincode.", "is-error");
        return;
      }

      if (paymentMethod === "UPI") {
        const upiId = String(formData.get("upiId")).trim();
        if (!upiId || upiId.indexOf("@") === -1) {
          setMessage("Enter a valid UPI ID to continue.", "is-error");
          return;
        }
      }

      if (paymentMethod === "Card") {
        const cardNumber = String(formData.get("cardNumber")).replace(/\D/g, "");
        const cvv = String(formData.get("cvv")).replace(/\D/g, "");
        if (cardNumber.length < 16 || cvv.length < 3) {
          setMessage("Enter valid card details before placing the order.", "is-error");
          return;
        }
      }

      const address = {
        fullName: String(formData.get("fullName")).trim(),
        phone: phone,
        email: String(formData.get("email")).trim(),
        addressLine: String(formData.get("addressLine")).trim(),
        city: String(formData.get("city")).trim(),
        state: String(formData.get("state")).trim(),
        pincode: pincode,
        landmark: String(formData.get("landmark")).trim(),
      };

      const result = window.ZoroStore.placeOrder({
        address: address,
        paymentMethod: paymentMethod,
        shippingMethod: "Boutique delivery",
      });

      if (!result.ok) {
        setMessage(result.message, "is-error");
        return;
      }

      window.ZoroUI.refreshShell();
      renderSuccess(result.order);
    });
  }

  renderCheckout();
});
