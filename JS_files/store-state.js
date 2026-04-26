(function () {
  const STORAGE_KEYS = {
    auth: "zoro-auth",
    users: "zoro-users",
    cart: "zoro-cart",
    address: "zoro-address",
    orders: "zoro-orders",
    lastViewed: "zoro-last-viewed-product",
    contacts: "zoro-contact-messages",
  };

  const memoryStore = {};

  function read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return Object.prototype.hasOwnProperty.call(memoryStore, key)
        ? memoryStore[key]
        : fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      memoryStore[key] = value;
    }
    return value;
  }

  function findProduct(productId) {
    return (window.ZoroCatalog && window.ZoroCatalog.products || []).find(function (product) {
      return product.id === productId;
    }) || null;
  }

  function getCart() {
    return read(STORAGE_KEYS.cart, []);
  }

  function saveCart(cart) {
    return write(STORAGE_KEYS.cart, cart);
  }

  function getCartItemsDetailed() {
    return getCart()
      .map(function (item) {
        const product = findProduct(item.productId);
        if (!product) {
          return null;
        }
        return {
          lineId: item.lineId,
          productId: item.productId,
          quantity: item.quantity,
          size: item.size,
          product: product,
        };
      })
      .filter(Boolean);
  }

  function calculateTotals(items) {
    const detailedItems = items || getCartItemsDetailed();
    const subtotal = detailedItems.reduce(function (sum, item) {
      return sum + item.product.price * item.quantity;
    }, 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= 2500 ? 0 : 149;
    const discount = subtotal >= 4000 ? 250 : 0;
    const total = Math.max(subtotal + shipping - discount, 0);
    const itemCount = detailedItems.reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);

    return {
      subtotal: subtotal,
      shipping: shipping,
      discount: discount,
      total: total,
      itemCount: itemCount,
    };
  }

  function getCartCount() {
    return calculateTotals().itemCount;
  }

  function addToCart(productId, size, quantity) {
    const product = findProduct(productId);
    if (!product) {
      return null;
    }

    const selectedSize = size || product.sizes[0] || "One Size";
    const qty = Math.max(Number(quantity) || 1, 1);
    const cart = getCart();
    const existing = cart.find(function (item) {
      return item.productId === productId && item.size === selectedSize;
    });

    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({
        lineId: "line-" + Date.now() + "-" + Math.random().toString(16).slice(2, 8),
        productId: productId,
        size: selectedSize,
        quantity: qty,
      });
    }

    saveCart(cart);
    return product;
  }

  function updateCartItem(lineId, quantity) {
    const nextQuantity = Math.max(Number(quantity) || 1, 1);
    const cart = getCart().map(function (item) {
      if (item.lineId === lineId) {
        return Object.assign({}, item, { quantity: nextQuantity });
      }
      return item;
    });
    saveCart(cart);
  }

  function removeCartItem(lineId) {
    const cart = getCart().filter(function (item) {
      return item.lineId !== lineId;
    });
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function getAuth() {
    return read(STORAGE_KEYS.auth, {
      loggedIn: false,
      name: "",
      email: "",
    });
  }

  function getUsers() {
    return read(STORAGE_KEYS.users, []);
  }

  function signIn(user) {
    const payload = {
      loggedIn: true,
      name: user.name,
      email: user.email,
    };
    write(STORAGE_KEYS.auth, payload);
    return payload;
  }

  function signOut() {
    write(STORAGE_KEYS.auth, {
      loggedIn: false,
      name: "",
      email: "",
    });
  }

  function registerUser(user) {
    const users = getUsers();
    const email = user.email.trim().toLowerCase();
    const alreadyExists = users.some(function (item) {
      return item.email === email;
    });

    if (alreadyExists) {
      return {
        ok: false,
        message: "An account with this email already exists.",
      };
    }

    const savedUser = {
      name: user.name.trim(),
      email: email,
      password: user.password,
    };

    users.push(savedUser);
    write(STORAGE_KEYS.users, users);
    signIn(savedUser);

    return {
      ok: true,
      user: savedUser,
    };
  }

  function authenticate(email, password) {
    const normalisedEmail = email.trim().toLowerCase();
    const user = getUsers().find(function (item) {
      return item.email === normalisedEmail;
    });

    if (!user) {
      return {
        ok: false,
        message: "We could not find an account with that email.",
      };
    }

    if (user.password !== password) {
      return {
        ok: false,
        message: "The password does not match this account.",
      };
    }

    signIn(user);
    return {
      ok: true,
      user: user,
    };
  }

  function getAddress() {
    return read(STORAGE_KEYS.address, {
      fullName: "",
      phone: "",
      email: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
      landmark: "",
    });
  }

  function saveAddress(address) {
    return write(STORAGE_KEYS.address, address);
  }

  function getOrders() {
    return read(STORAGE_KEYS.orders, []);
  }

  function placeOrder(payload) {
    const items = getCartItemsDetailed();
    const totals = calculateTotals(items);

    if (!items.length) {
      return {
        ok: false,
        message: "Your cart is empty.",
      };
    }

    const orders = getOrders();
    const order = {
      id: "ZORO-" + Date.now(),
      createdAt: new Date().toISOString(),
      items: items,
      totals: totals,
      address: payload.address,
      paymentMethod: payload.paymentMethod,
      shippingMethod: payload.shippingMethod,
    };

    orders.unshift(order);
    write(STORAGE_KEYS.orders, orders);
    saveAddress(payload.address);
    clearCart();

    return {
      ok: true,
      order: order,
    };
  }

  function setLastViewedProduct(productId) {
    write(STORAGE_KEYS.lastViewed, productId);
  }

  function getLastViewedProduct() {
    return read(STORAGE_KEYS.lastViewed, window.ZoroCatalog.defaultProductId);
  }

  function saveContactMessage(message) {
    const messages = read(STORAGE_KEYS.contacts, []);
    messages.unshift(
      Object.assign({}, message, {
        createdAt: new Date().toISOString(),
      })
    );
    write(STORAGE_KEYS.contacts, messages);
  }

  window.ZoroStore = {
    STORAGE_KEYS: STORAGE_KEYS,
    findProduct: findProduct,
    getCart: getCart,
    getCartItemsDetailed: getCartItemsDetailed,
    calculateTotals: calculateTotals,
    getCartCount: getCartCount,
    addToCart: addToCart,
    updateCartItem: updateCartItem,
    removeCartItem: removeCartItem,
    clearCart: clearCart,
    getAuth: getAuth,
    signIn: signIn,
    signOut: signOut,
    registerUser: registerUser,
    authenticate: authenticate,
    getAddress: getAddress,
    saveAddress: saveAddress,
    getOrders: getOrders,
    placeOrder: placeOrder,
    setLastViewedProduct: setLastViewedProduct,
    getLastViewedProduct: getLastViewedProduct,
    saveContactMessage: saveContactMessage,
  };
})();
