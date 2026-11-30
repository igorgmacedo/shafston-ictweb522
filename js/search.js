document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.querySelector(".search-form");
  const searchInput = document.getElementById("site-search");
  const navBar = document.querySelector("nav");
  const categoryItems = Array.from(document.querySelectorAll(".category-item"));
  const isProductsPage =
    window.location.pathname.toLowerCase().includes("products.html") ||
    categoryItems.length === 12;

  const categoryKeywords = {
    audio: "audio headphones speakers microphone headset earbuds soundbar",
    computers: "computers desktop pc workstation tower gaming rig all-in-one",
    graphics_cards: "graphics cards gpu video card nvidia rtx radeon geforce",
    keyboard_and_mice: "keyboard and mice mechanical wireless mouse ergonomic gaming",
    laptops: "laptops notebook ultrabook macbook thinkpad chromebook portable",
    monitors: "monitors screen display 4k ultrawide ips gaming monitor",
    networking: "networking router wifi modem switch ethernet mesh cable",
    peripherals: "peripherals webcam usb hub docking station external drive",
    printing: "printing & scanning printer scanner laser inkjet toner multifunction",
    software: "software windows office antivirus adobe operating system license",
    storage: "storage ssd nvme hard drive hdd flash drive usb memory card",
    tablets: "tablets ipad galaxy tab stylus e-reader touchscreen"
  };

  if (!searchForm || !searchInput) return;

  const statusBar = document.createElement("div");
  statusBar.className = "search-status";
  statusBar.hidden = true;

  if (isProductsPage) {
    const mainSection = document.querySelector("section.main");
    if (mainSection) mainSection.insertAdjacentElement("afterend", statusBar);
  } else if (navBar) {
    statusBar.classList.add("search-status-global");
    navBar.insertAdjacentElement("afterend", statusBar);
  }

  const hideStatus = () => {
    statusBar.hidden = true;
    statusBar.innerHTML = "";
  };

  const getMatchingIds = (rawQuery) => {
    const query = rawQuery.trim().toLowerCase();
    if (!query) return Object.keys(categoryKeywords);

    return Object.entries(categoryKeywords)
      .filter(([id, keywords]) => id.includes(query) || keywords.includes(query))
      .map(([id]) => id);
  };

  const showNoResults = (rawQuery) => {
    statusBar.innerHTML = `
      <span>No products or categories matched "<strong>${escapeHtml(rawQuery)}</strong>". Try searching for <em>Laptop</em>, <em>Software</em>, or <em>Tablet</em>.</span>
      <button type="button" id="clear-search">Dismiss</button>
    `;
    statusBar.hidden = false;

    document.getElementById("clear-search")?.addEventListener("click", () => {
      searchInput.value = "";
      hideStatus();
      if (isProductsPage) {
        categoryItems.forEach((item) => (item.style.display = ""));
        window.history.replaceState({}, "", "products.html");
      }
    });
  };

  const filterProductsPage = (rawQuery) => {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      categoryItems.forEach((item) => (item.style.display = ""));
      hideStatus();
      return;
    }

    let visibleCount = 0;
    categoryItems.forEach((item) => {
      const title = item.querySelector("h2")?.textContent.toLowerCase() || "";
      const keywords = categoryKeywords[item.id] || "";
      const isMatch = title.includes(query) || keywords.includes(query);

      item.style.display = isMatch ? "" : "none";
      if (isMatch) visibleCount++;
    });

    if (visibleCount === 0) {
      showNoResults(rawQuery);
      return;
    }

    statusBar.innerHTML = `
      <span>Showing <strong>${visibleCount}</strong> matching categor${visibleCount === 1 ? "y" : "ies"} for "<strong>${escapeHtml(rawQuery)}</strong>"</span>
      <button type="button" id="clear-search">Clear Search</button>
    `;
    statusBar.hidden = false;

    document.getElementById("clear-search")?.addEventListener("click", () => {
      searchInput.value = "";
      filterProductsPage("");
      window.history.replaceState({}, "", "products.html");
    });
  };

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const rawQuery = searchInput.value.trim();

    if (!rawQuery) {
      hideStatus();
      if (isProductsPage) filterProductsPage("");
      return;
    }

    if (isProductsPage) {
      filterProductsPage(rawQuery);
      return;
    }

    const matches = getMatchingIds(rawQuery);
    if (matches.length === 0) {
      showNoResults(rawQuery);
    } else {
      window.location.href = `products.html?q=${encodeURIComponent(rawQuery)}`;
    }
  });

  if (isProductsPage) {
    searchInput.addEventListener("input", () => {
      filterProductsPage(searchInput.value);
    });

    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q");
    if (initialQuery) {
      searchInput.value = initialQuery;
      filterProductsPage(initialQuery);
    }
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
  
  // Mobile Hamburger Menu Toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.getElementById("primary-menu");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      navMenu.classList.toggle("is-open", !isExpanded);
    });

    // Close menu automatically if user resizes back to desktop width
    window.addEventListener("resize", () => {
      if (window.innerWidth > 680) {
        menuToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      }
    });
  }
  
  // Simple Persistent Cart Counter & Clear Cart Function
  // Persistent Cart Counter, Aside Sync & Shopping Cart Page Renderer
  const cartCountEl = document.querySelector("aside table tr:first-child td:first-child");
  const cartSubtotalEl = document.querySelector("aside table tr:first-child td:last-child");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const checkoutAsideBtn = document.querySelector("aside table tr:last-child button:first-child");
  let cart = JSON.parse(localStorage.getItem("cf_cart") || "[]");

  const saveCart = () => {
    localStorage.setItem("cf_cart", JSON.stringify(cart));
    renderAsideCart();
    renderCartPage();
  };

  const renderAsideCart = () => {
    if (!cartCountEl || !cartSubtotalEl) return;
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.innerHTML = `<a href="${window.location.pathname.includes("/sub-pages/") ? "../cart.html" : "cart.html"}" style="color:inherit;text-decoration:underline;">${totalItems} ${totalItems === 1 ? "item" : "items"}.</a>`;
    cartSubtotalEl.textContent = `Cart sub-total: $${subtotal}.`;

    if (clearCartBtn) {
      clearCartBtn.hidden = totalItems === 0;
    }
  };

  const renderCartPage = () => {
    const emptyState = document.getElementById("cart-empty-state");
    const filledState = document.getElementById("cart-filled-state");
    const tbody = document.getElementById("cart-items-body");
    if (!emptyState || !filledState || !tbody) return;

    if (cart.length === 0) {
      emptyState.hidden = false;
      filledState.hidden = true;
      return;
    }

    emptyState.hidden = true;
    filledState.hidden = false;

    tbody.innerHTML = cart
      .map(
        (item, index) => `
        <tr>
          <td><strong>${escapeHtml(item.name)}</strong></td>
          <td>$${item.price.toFixed(2)}</td>
          <td>
            <div class="qty-controls">
              <button type="button" class="qty-dec" data-index="${index}" aria-label="Decrease quantity">&minus;</button>
              <span class="qty-value">${item.qty}</span>
              <button type="button" class="qty-inc" data-index="${index}" aria-label="Increase quantity">+</button>
            </div>
          </td>
          <td><strong>$${(item.price * item.qty).toFixed(2)}</strong></td>
          <td>
            <button type="button" class="remove-item-btn" data-index="${index}">Remove</button>
          </td>
        </tr>
      `
      )
      .join("");

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const gstIncluded = subtotal / 11;

    document.getElementById("summary-count").textContent = totalItems;
    document.getElementById("summary-gst").textContent = `$${gstIncluded.toFixed(2)}`;
    document.getElementById("summary-total").textContent = `$${subtotal.toFixed(2)}`;

    tbody.querySelectorAll(".qty-inc").forEach((btn) => {
      btn.addEventListener("click", () => {
        cart[Number(btn.dataset.index)].qty += 1;
        saveCart();
      });
    });

    tbody.querySelectorAll(".qty-dec").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        if (cart[idx].qty > 1) {
          cart[idx].qty -= 1;
        } else {
          cart.splice(idx, 1);
        }
        saveCart();
      });
    });

    tbody.querySelectorAll(".remove-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        cart.splice(Number(btn.dataset.index), 1);
        saveCart();
      });
    });
  };

  renderAsideCart();
  renderCartPage();

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      const existing = cart.find((item) => item.name === name);

      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ name, price, qty: 1 });
      }

      saveCart();
    });
  });

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      cart = [];
      saveCart();
    });
  }

  document.getElementById("cart-page-clear")?.addEventListener("click", () => {
    cart = [];
    saveCart();
  });

  if (checkoutAsideBtn && !window.location.pathname.endsWith("cart.html")) {
    checkoutAsideBtn.addEventListener("click", () => {
      const target = window.location.pathname.includes("/sub-pages/")
        ? "../cart.html"
        : "cart.html";
      window.location.href = target;
    });
  }
  
  // Checkout Page Renderer & Order Submission
  const initCheckoutPage = () => {
    const emptyState = document.getElementById("checkout-empty-state");
    const activeState = document.getElementById("checkout-active-state");
    const confirmState = document.getElementById("checkout-confirmation");
    const checkoutForm = document.getElementById("checkout-form");
    if (!emptyState || !activeState || !checkoutForm) return;

    if (cart.length === 0) {
      emptyState.hidden = false;
      activeState.hidden = true;
      return;
    }

    emptyState.hidden = true;
    activeState.hidden = false;

    const listEl = document.getElementById("checkout-items-list");
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const gstIncluded = subtotal / 11;

    listEl.innerHTML = cart
      .map(
        (item) => `
        <li>
          <span><strong>${item.qty}&times;</strong> ${escapeHtml(item.name)}</span>
          <strong>$${(item.price * item.qty).toFixed(2)}</strong>
        </li>
      `
      )
      .join("");

    document.getElementById("checkout-gst").textContent = `$${gstIncluded.toFixed(2)}`;
    document.getElementById("checkout-total").textContent = `$${subtotal.toFixed(2)}`;

    // Auto-format card number (spaces every 4 digits) & expiry (MM/YY)
    const cardInput = document.getElementById("chk-cardnumber");
    cardInput?.addEventListener("input", () => {
      const digits = cardInput.value.replace(/\D/g, "").slice(0, 16);
      cardInput.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    });

    const expiryInput = document.getElementById("chk-expiry");
    expiryInput?.addEventListener("input", () => {
      const digits = expiryInput.value.replace(/\D/g, "").slice(0, 4);
      expiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    });

    checkoutForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const customerName = document.getElementById("chk-fullname").value.trim();
      const customerEmail = document.getElementById("chk-email").value.trim();
      const street = document.getElementById("chk-address").value.trim();
      const suburb = document.getElementById("chk-suburb").value.trim();
      const state = document.getElementById("chk-state").value;
      const postcode = document.getElementById("chk-postcode").value.trim();
      const orderRef = `CF-${Math.floor(100000 + Math.random() * 900000)}`;

      document.getElementById("confirmation-details").innerHTML =
        `Hi <strong>${escapeHtml(customerName)}</strong>, your order <strong>#${orderRef}</strong> has been received and is being prepared for dispatch from our Parramatta warehouse.`;

      document.getElementById("confirmation-meta").innerHTML = `
        <li><strong>Tax Invoice Sent To:</strong> ${escapeHtml(customerEmail)}</li>
        <li><strong>Delivery Address:</strong> ${escapeHtml(street)}, ${escapeHtml(suburb)} ${escapeHtml(state)} ${escapeHtml(postcode)}</li>
        <li><strong>Total Charged (AUD):</strong> $${subtotal.toFixed(2)} (incl. $${gstIncluded.toFixed(2)} GST)</li>
      `;

      // Clear cart upon successful order placement
      cart = [];
      saveCart();

      activeState.hidden = true;
      confirmState.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  initCheckoutPage();

  // Registration Form Validation & Client-Side Confirmation
  const initRegistrationForm = () => {
    const regForm = document.getElementById("registration-form");
    const confirmCard = document.getElementById("register-confirmation");
    if (!regForm || !confirmCard) return;

    const statePostcodeRanges = {
      ACT: [[200, 299], [2600, 2618], [2900, 2920]],
      NSW: [[1000, 2599], [2619, 2899], [2921, 2999]],
      NT: [[800, 999]],
      QLD: [[4000, 4999], [9000, 9999]],
      SA: [[5000, 5999]],
      TAS: [[7000, 7999]],
      VIC: [[3000, 3999], [8000, 8999]],
      WA: [[6000, 6999]],
    };

    const isPostcodeValidForState = (postcode, state) => {
      const num = Number(postcode);
      const ranges = statePostcodeRanges[state];
      if (!ranges || Number.isNaN(num)) return false;
      return ranges.some(([min, max]) => num >= min && num <= max);
    };

    const setFieldError = (fieldId, message) => {
      const input = document.getElementById(fieldId);
      const errEl = document.getElementById(`err-${fieldId}`);
      if (!input || !errEl) return;

      if (message) {
        input.classList.add("input-invalid");
        input.setAttribute("aria-invalid", "true");
        errEl.textContent = message;
      } else {
        input.classList.remove("input-invalid");
        input.removeAttribute("aria-invalid");
        errEl.textContent = "";
      }
    };

    const clearAllErrors = () => {
      regForm.querySelectorAll("input, select").forEach((el) => {
        if (el.id) setFieldError(el.id, "");
      });
    };

    // Strip non-digits on postcode and phone while typing
    const postcodeInput = document.getElementById("postcode");
    postcodeInput?.addEventListener("input", () => {
      postcodeInput.value = postcodeInput.value.replace(/\D/g, "").slice(0, 4);
    });

    const phoneInput = document.getElementById("phone");
    phoneInput?.addEventListener("input", () => {
      phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
    });

    regForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearAllErrors();

      let isValid = true;
      let firstInvalidEl = null;

      const fail = (id, msg) => {
        setFieldError(id, msg);
        isValid = false;
        if (!firstInvalidEl) firstInvalidEl = document.getElementById(id);
      };

      const username = document.getElementById("username").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirm-password").value;
      const firstName = document.getElementById("first-name").value.trim();
      const surname = document.getElementById("surname").value.trim();
      const dob = document.getElementById("dob").value;
      const address = document.getElementById("address").value.trim();
      const suburb = document.getElementById("suburb").value.trim();
      const postcode = postcodeInput.value.trim();
      const state = document.getElementById("state").value;
      const phone = phoneInput.value.trim();

      if (!/^[A-Za-z0-9_]{4,20}$/.test(username)) {
        fail("username", "Username must be 4–20 characters using letters, numbers, or underscores.");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        fail("email", "Please enter a valid email address (e.g. alex@example.com.au).");
      }

      if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
        fail("password", "Password must be at least 8 characters and include 1 uppercase letter and 1 number.");
      }

      if (!confirmPassword || confirmPassword !== password) {
        fail("confirm-password", "Passwords do not match.");
      }

      if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]{2,40}$/.test(firstName)) {
        fail("first-name", "Please enter a valid first name (at least 2 letters).");
      }

      if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]{2,40}$/.test(surname)) {
        fail("surname", "Please enter a valid surname (at least 2 letters).");
      }

      if (dob) {
        const birthDate = new Date(dob);
        const minAgeDate = new Date();
        minAgeDate.setFullYear(minAgeDate.getFullYear() - 16);
        if (birthDate > minAgeDate) {
          fail("dob", "You must be at least 16 years old to register.");
        }
      }

      if (address.length < 5) {
        fail("address", "Please enter your full street address.");
      }

      if (suburb.length < 2) {
        fail("suburb", "Please enter your suburb.");
      }

      if (!state) {
        fail("state", "Please select an Australian state or territory.");
      }

      if (!/^\d{4}$/.test(postcode)) {
        fail("postcode", "Please enter a valid 4-digit Australian postcode.");
      } else if (state && !isPostcodeValidForState(postcode, state)) {
        fail("postcode", `Postcode ${postcode} does not match ${state}.`);
      }

      if (phone && !/^0\d{9}$/.test(phone)) {
        fail("phone", "Phone number must be 10 digits starting with 0 (e.g. 0412345678).");
      }

      if (!isValid) {
        firstInvalidEl?.focus();
        return;
      }

      // Show confirmation card
      const memberId = `CFM-${Math.floor(10000 + Math.random() * 90000)}`;
      document.getElementById("reg-confirmation-details").innerHTML =
        `Thank you, <strong>${escapeHtml(firstName)} ${escapeHtml(surname)}</strong>! Your Computer Force member account (<strong>${memberId}</strong>) has been registered.`;

      document.getElementById("reg-confirmation-meta").innerHTML = `
        <li><strong>Username:</strong> ${escapeHtml(username)}</li>
        <li><strong>Email:</strong> ${escapeHtml(email)}</li>
        <li><strong>Registered Address:</strong> ${escapeHtml(address)}, ${escapeHtml(suburb)} ${escapeHtml(state)} ${escapeHtml(postcode)}</li>
      `;

      regForm.hidden = true;
      confirmCard.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("register-reset-btn")?.addEventListener("click", () => {
      clearAllErrors();
    });

    document.getElementById("register-another-btn")?.addEventListener("click", () => {
      regForm.reset();
      clearAllErrors();
      confirmCard.hidden = true;
      regForm.hidden = false;
    });
  };

  initRegistrationForm();
  
});
