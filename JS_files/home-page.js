document.addEventListener("DOMContentLoaded", function () {
  const categoryHost = document.getElementById("home-categories");
  const featuredHost = document.getElementById("home-featured");
  const collectionHost = document.getElementById("home-collections");
  const featuredProducts = window.ZoroCatalog.featuredIds
    .map(function (id) {
      return window.ZoroStore.findProduct(id);
    })
    .filter(Boolean);

  if (categoryHost) {
    categoryHost.innerHTML = window.ZoroCatalog.collections
      .map(function (collection) {
        return (
          '<a class="category-card" href="' +
          collection.href +
          '">' +
          '  <img src="' +
          collection.image +
          '" alt="' +
          window.ZoroUI.escapeHtml(collection.title) +
          '">' +
          '  <div class="category-card__content">' +
          "    <span class=\"eyebrow\">Curated edit</span>" +
          "    <h3>" +
          window.ZoroUI.escapeHtml(collection.title) +
          "</h3>" +
          "    <p>" +
          window.ZoroUI.escapeHtml(collection.copy) +
          "</p>" +
          '    <span class="button button--ghost">Explore</span>' +
          "  </div>" +
          "</a>"
        );
      })
      .join("");
  }

  if (featuredHost) {
    window.ZoroUI.renderProductGrid(featuredProducts, featuredHost);
  }

  if (collectionHost) {
    const genderPicks = ["men", "women", "kids"]
      .map(function (genderKey) {
        return window.ZoroCatalog.products.find(function (product) {
          return product.gender === genderKey;
        });
      })
      .filter(Boolean);

    collectionHost.innerHTML = genderPicks
      .map(function (product) {
        return (
          '<article class="collection-card card-surface">' +
          '  <img src="' +
          product.image +
          '" alt="' +
          window.ZoroUI.escapeHtml(product.name) +
          '">' +
          '  <div class="collection-card__content">' +
          '    <span class="eyebrow">' +
          window.ZoroUI.escapeHtml(product.brand) +
          "</span>" +
          "    <h3>" +
          window.ZoroUI.escapeHtml(product.name) +
          "</h3>" +
          "    <p>" +
          window.ZoroUI.escapeHtml(product.description) +
          "</p>" +
          '    <a class="button button--ghost" href="product-details.html?product=' +
          product.id +
          '" data-product-link="' +
          product.id +
          '">View look</a>' +
          "  </div>" +
          "</article>"
        );
      })
      .join("");
  }
});
