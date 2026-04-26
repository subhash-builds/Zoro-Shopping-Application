document.addEventListener("DOMContentLoaded", function () {
  const products = window.ZoroCatalog.products.slice();
  const searchInput = document.getElementById("catalog-search");
  const sortSelect = document.getElementById("sort-select");
  const gridHost = document.getElementById("catalog-grid");
  const resultsCopy = document.getElementById("results-copy");
  const filterGroupsHost = document.getElementById("filter-groups");
  const activeFiltersHost = document.getElementById("active-filters");
  const clearFiltersButton = document.getElementById("clear-filters");
  const panel = document.getElementById("filters-panel");
  const filterToggle = document.getElementById("filter-toggle");
  const bannerHeading = document.getElementById("catalog-banner-title");
  const bannerCopy = document.getElementById("catalog-banner-copy");

  const colorFamilies = {
    black: {
      label: "Black & Grey",
      colorHex: "#2f3136",
      values: ["black", "charcoal", "slate", "gray"],
    },
    blue: {
      label: "Blue",
      colorHex: "#3f67ac",
      values: ["blue", "navy"],
    },
    red: {
      label: "Red & Burgundy",
      colorHex: "#9d3145",
      values: ["red", "maroon", "burgundy", "wine"],
    },
    pink: {
      label: "Pink",
      colorHex: "#d37fa6",
      values: ["pink", "magenta"],
    },
    green: {
      label: "Green",
      colorHex: "#2d815d",
      values: ["green"],
    },
    white: {
      label: "White & Ivory",
      colorHex: "#e7e1d8",
      values: ["white", "ivory", "cream"],
    },
    neutral: {
      label: "Beige & Brown",
      colorHex: "#a88a68",
      values: ["beige", "brown"],
    },
    purple: {
      label: "Purple",
      colorHex: "#9070b6",
      values: ["purple"],
    },
    multi: {
      label: "Multicolor",
      colorHex: "#b47772",
      values: ["multi"],
    },
  };

  const priceRanges = [
    { id: "under-900", label: "Under ₹900", min: 0, max: 899 },
    { id: "900-1299", label: "₹900 to ₹1,299", min: 900, max: 1299 },
    { id: "1300-1699", label: "₹1,300 to ₹1,699", min: 1300, max: 1699 },
    { id: "1700-plus", label: "Above ₹1,700", min: 1700, max: Infinity },
  ];

  const params = new URLSearchParams(window.location.search);
  const initialGender = params.get("gender");

  const state = {
    search: "",
    sort: "featured",
    genders: new Set(initialGender ? [initialGender] : []),
    brands: new Set(),
    colors: new Set(),
    prices: new Set(),
  };

  function getColorFamily(product) {
    const family = Object.keys(colorFamilies).find(function (key) {
      return colorFamilies[key].values.indexOf(product.color) !== -1;
    });

    return family || "multi";
  }

  function syncFilterPanel(forceOpen) {
    if (!panel || !filterToggle) {
      return;
    }

    const compactLayout = window.innerWidth <= 1120;
    const shouldOpen = compactLayout ? Boolean(forceOpen) : true;
    panel.classList.toggle("is-open", shouldOpen);
    filterToggle.setAttribute("aria-expanded", String(shouldOpen));
    filterToggle.textContent = shouldOpen ? "Hide filters" : "Show filters";
  }

  function buildOptions(key) {
    const map = new Map();
    products.forEach(function (product) {
      const value = key === "color" ? getColorFamily(product) : product[key];
      if (!map.has(value)) {
        map.set(value, {
          id: value,
          label:
            key === "gender"
              ? product.genderLabel
              : key === "color"
                ? colorFamilies[value].label
                : product.brand,
          count: 0,
          colorHex: key === "color" ? colorFamilies[value].colorHex : product.colorHex,
        });
      }
      map.get(value).count += 1;
    });
    return Array.from(map.values()).sort(function (left, right) {
      return left.label.localeCompare(right.label);
    });
  }

  const groups = [
    {
      title: "Gender",
      key: "genders",
      options: buildOptions("gender"),
    },
    {
      title: "Color",
      key: "colors",
      options: buildOptions("color"),
    },
    {
      title: "Brand",
      key: "brands",
      options: buildOptions("brand"),
    },
    {
      title: "Price",
      key: "prices",
      options: priceRanges.map(function (range) {
        const count = products.filter(function (product) {
          return product.price >= range.min && product.price <= range.max;
        }).length;
        return {
          id: range.id,
          label: range.label,
          count: count,
        };
      }),
    },
  ];

  function matchesPrice(product) {
    if (!state.prices.size) {
      return true;
    }

    return Array.from(state.prices).some(function (priceId) {
      const range = priceRanges.find(function (candidate) {
        return candidate.id === priceId;
      });
      return range && product.price >= range.min && product.price <= range.max;
    });
  }

  function applyFilters() {
    const query = state.search.trim().toLowerCase();

    return products
      .filter(function (product) {
        const matchesSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query);
        const matchesGender =
          !state.genders.size || state.genders.has(product.gender);
        const matchesBrand =
          !state.brands.size || state.brands.has(product.brand);
        const matchesColor =
          !state.colors.size || state.colors.has(getColorFamily(product));

        return (
          matchesSearch &&
          matchesGender &&
          matchesBrand &&
          matchesColor &&
          matchesPrice(product)
        );
      })
      .sort(function (left, right) {
        if (state.sort === "price-asc") {
          return left.price - right.price;
        }
        if (state.sort === "price-desc") {
          return right.price - left.price;
        }
        if (state.sort === "rating") {
          return right.rating - left.rating;
        }
        return Number(right.featured) - Number(left.featured) || right.rating - left.rating;
      });
  }

  function renderBanner() {
    if (!bannerHeading || !bannerCopy) {
      return;
    }

    if (state.genders.size === 1) {
      const gender = Array.from(state.genders)[0];
      bannerHeading.textContent = window.ZoroUI.capitalise(gender) + " Collection";
      bannerCopy.textContent =
        "Explore a deeper " +
        gender +
        " catalog with accurate filters for price, color, brand, and focused browsing.";
      return;
    }

    bannerHeading.textContent = "Curated Fashion Catalog";
    bannerCopy.textContent =
      "Browse the full 60-product catalog with connected search, live filtering, and shared product data across the storefront.";
  }

  function renderFilterGroups() {
    filterGroupsHost.innerHTML = groups
      .map(function (group) {
        return (
          '<section class="filters-group">' +
          "  <h3>" +
          group.title +
          "</h3>" +
          '  <div class="filter-list">' +
          group.options
            .map(function (option) {
              const set = state[group.key];
              const checked = set.has(option.id) ? "checked" : "";
              return (
                '<div class="filter-option">' +
                "  <label>" +
                '    <input type="checkbox" data-filter-group="' +
                group.key +
                '" value="' +
                option.id +
                '" ' +
                checked +
                ">" +
                (option.colorHex
                  ? '<span class="swatch-chip"><span class="swatch-chip__dot" style="background:' +
                    option.colorHex +
                    '"></span>' +
                    option.label +
                    "</span>"
                  : option.label) +
                "  </label>" +
                "  <span>" +
                option.count +
                "</span>" +
                "</div>"
              );
            })
            .join("") +
          "  </div>" +
          "</section>"
        );
      })
      .join("");
  }

  function renderActiveFilters() {
    const chips = [];

    if (state.search) {
      chips.push({
        label: 'Search: "' + state.search + '"',
        group: "search",
        value: state.search,
      });
    }

    ["genders", "colors", "brands", "prices"].forEach(function (groupKey) {
      Array.from(state[groupKey]).forEach(function (value) {
        const group = groups.find(function (entry) {
          return entry.key === groupKey;
        });
        const option = group.options.find(function (entry) {
          return entry.id === value;
        });
        chips.push({
          label: option.label,
          group: groupKey,
          value: value,
        });
      });
    });

    activeFiltersHost.innerHTML = chips
      .map(function (chip) {
        return (
          '<button class="active-filter" type="button" data-remove-filter="' +
          chip.group +
          '" data-remove-value="' +
          chip.value +
          '">' +
          chip.label +
          " ×</button>"
        );
      })
      .join("");
  }

  function renderResults() {
    const filtered = applyFilters();
    renderBanner();
    renderActiveFilters();
    resultsCopy.textContent = filtered.length + " products matched your current filters.";

    if (!filtered.length) {
      gridHost.innerHTML =
        '<div class="empty-state card-surface">' +
        "  <h2>No matching products yet</h2>" +
        '  <p class="empty-copy">Try clearing a filter or broadening the search. The catalog now filters from a 60-product shared catalog instead of hardcoded sections.</p>' +
        '  <button class="button button--ghost" type="button" id="empty-clear-button">Clear filters</button>' +
        "</div>";
      const emptyClearButton = document.getElementById("empty-clear-button");
      if (emptyClearButton) {
        emptyClearButton.addEventListener("click", clearFilters);
      }
      return;
    }

    window.ZoroUI.renderProductGrid(filtered, gridHost);
  }

  function clearFilters() {
    state.search = "";
    state.sort = "featured";
    state.genders.clear();
    state.brands.clear();
    state.colors.clear();
    state.prices.clear();

    if (searchInput) {
      searchInput.value = "";
    }
    if (sortSelect) {
      sortSelect.value = "featured";
    }

    renderFilterGroups();
    renderResults();
  }

  filterGroupsHost.addEventListener("change", function (event) {
    const input = event.target.closest("[data-filter-group]");
    if (!input) {
      return;
    }

    const groupKey = input.dataset.filterGroup;
    if (input.checked) {
      state[groupKey].add(input.value);
    } else {
      state[groupKey].delete(input.value);
    }
    renderResults();
  });

  activeFiltersHost.addEventListener("click", function (event) {
    const button = event.target.closest("[data-remove-filter]");
    if (!button) {
      return;
    }

    if (button.dataset.removeFilter === "search") {
      state.search = "";
      if (searchInput) {
        searchInput.value = "";
      }
    } else {
      state[button.dataset.removeFilter].delete(button.dataset.removeValue);
    }

    renderFilterGroups();
    renderResults();
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      state.search = searchInput.value;
      renderResults();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      renderResults();
    });
  }

  if (clearFiltersButton) {
    clearFiltersButton.addEventListener("click", clearFilters);
  }

  if (filterToggle && panel) {
    filterToggle.addEventListener("click", function () {
      syncFilterPanel(!panel.classList.contains("is-open"));
    });
  }

  window.addEventListener("resize", function () {
    syncFilterPanel(panel.classList.contains("is-open"));
  });

  renderFilterGroups();
  renderResults();
  syncFilterPanel(false);
});
