const coffeeMenu = [
  {
    id: 1,
    name: "Espresso",
    description: "Kopi murni dengan rasa kuat dan bold",
    basePrice: 18000,
    category: "espresso",
    isPopular: true,
    image: "☕",
  },
  {
    id: 2,
    name: "Americano",
    description: "Espresso dengan air panas, rasa lembut",
    basePrice: 22000,
    category: "espresso",
    isPopular: false,
    image: "🥤",
  },
  {
    id: 3,
    name: "Cappuccino",
    description: "Espresso dengan susu steamed dan foam",
    basePrice: 28000,
    category: "milk-based",
    isPopular: true,
    image: "🍵",
  },
  {
    id: 4,
    name: "Latte",
    description: "Espresso dengan susu creamy yang lembut",
    basePrice: 30000,
    category: "milk-based",
    isPopular: true,
    image: "🥛",
  },
  {
    id: 5,
    name: "Mocha",
    description: "Espresso dengan cokelat dan susu",
    basePrice: 32000,
    category: "specialty",
    isPopular: false,
    image: "🍫",
  },
  {
    id: 6,
    name: "Caramel Macchiato",
    description: "Latte dengan sirup caramel yang manis",
    basePrice: 35000,
    category: "specialty",
    isPopular: true,
    image: "🍯",
  },
];

// Object untuk ukuran kopi dengan multiplier harga
const sizeOptions = {
  small: { label: "Small", multiplier: 1, ml: 240 },
  medium: { label: "Medium", multiplier: 1.3, ml: 350 },
  large: { label: "Large", multiplier: 1.6, ml: 470 },
};

// VARIABLE: State aplikasi
let cart = [];
let isOrdered = false;
let orderNumber = "";
let customerName = "";

// ========================================
// FUNCTION: Berbagai fungsi untuk kalkulasi dan logic
// ========================================

// FUNCTION: Menghitung harga berdasarkan ukuran (menggunakan object property access)
function calculatePrice(basePrice, size) {
  const multiplier = sizeOptions[size].multiplier;
  return Math.round(basePrice * multiplier);
}

// FUNCTION: Format currency ke Rupiah
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// FUNCTION: Menghitung total cart menggunakan FOR loop
function calculateCartTotal() {
  let total = 0;
  // PERULANGAN: For loop untuk menjumlahkan total
  for (let i = 0; i < cart.length; i++) {
    total += cart[i].itemTotal;
  }
  return total;
}

// FUNCTION: Mendapatkan total items menggunakan WHILE loop
function getTotalItems() {
  let count = 0;
  let i = 0;
  // PERULANGAN: While loop untuk menghitung jumlah item
  while (i < cart.length) {
    count += cart[i].quantity;
    i++;
  }
  return count;
}

// FUNCTION: Mendapatkan label kategori menggunakan SWITCH-CASE
function getCategoryLabel(category) {
  // KONDISI: Switch-case untuk menentukan label
  switch (category) {
    case "espresso":
      return "Espresso Based";
    case "milk-based":
      return "Milk Based";
    case "specialty":
      return "Specialty Drinks";
    default:
      return "Other";
  }
}

// FUNCTION: Menentukan diskon menggunakan IF-ELSE
function getDiscount(total) {
  // KONDISI: If-else untuk menentukan diskon berdasarkan total
  if (total >= 200000) {
    return { percentage: 15, amount: Math.round(total * 0.15) };
  } else if (total >= 100000) {
    return { percentage: 10, amount: Math.round(total * 0.1) };
  } else if (total >= 50000) {
    return { percentage: 5, amount: Math.round(total * 0.05) };
  } else {
    return { percentage: 0, amount: 0 };
  }
}

// FUNCTION: Generate nomor pesanan
function generateOrderNumber() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `ORD-${timestamp}-${random}`;
}

// FUNCTION: Menampilkan toast notification
function showToast(message) {
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");
  toastMessage.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ========================================
// FUNCTION: Render UI Components
// ========================================

// FUNCTION: Render menu cards menggunakan MAP
function renderMenu() {
  const menuGrid = document.getElementById("menuGrid");

  // PERULANGAN: Map untuk generate HTML setiap kopi
  const menuHTML = coffeeMenu
    .map((coffee, index) => {
      // KONDISI: Ternary operator untuk popular badge
      const popularBadge = coffee.isPopular
        ? `<span class="popular-badge">⭐ Popular</span>`
        : "";

      // PERULANGAN: Object.entries untuk render size options
      const sizeButtonsHTML = Object.entries(sizeOptions)
        .map(
          ([key, value]) => `
        <button 
          class="size-btn ${key === "medium" ? "active" : ""}" 
          data-size="${key}"
          data-coffee-id="${coffee.id}"
        >
          ${value.label}
          <span>${value.ml}ml</span>
        </button>
      `
        )
        .join("");

      return `
      <div class="coffee-card" data-coffee-id="${
        coffee.id
      }" style="animation-delay: ${index * 0.1}s">
        ${popularBadge}
        <div class="coffee-emoji">${coffee.image}</div>
        <h3 class="coffee-name">${coffee.name}</h3>
        <p class="coffee-category">${getCategoryLabel(coffee.category)}</p>
        <p class="coffee-description">${coffee.description}</p>
        
        <div class="size-section">
          <p class="size-label">Pilih Ukuran:</p>
          <div class="size-options">
            ${sizeButtonsHTML}
          </div>
        </div>
        
        <div class="quantity-section">
          <p class="size-label">Jumlah:</p>
          <div class="quantity-controls">
            <button class="qty-btn" data-action="decrease" data-coffee-id="${
              coffee.id
            }">−</button>
            <span class="qty-value" id="qty-${coffee.id}">1</span>
            <button class="qty-btn" data-action="increase" data-coffee-id="${
              coffee.id
            }">+</button>
          </div>
        </div>
        
        <div class="card-footer">
          <div>
            <p class="price-label">Total</p>
            <p class="price-value" id="price-${coffee.id}">${formatCurrency(
        calculatePrice(coffee.basePrice, "medium")
      )}</p>
          </div>
          <button class="add-btn" data-coffee-id="${coffee.id}">Tambah</button>
        </div>
      </div>
    `;
    })
    .join("");

  menuGrid.innerHTML = menuHTML;
  attachMenuEventListeners();
}

// FUNCTION: Render cart
function renderCart() {
  const cartContainer = document.getElementById("cartContainer");
  const cartBadge = document.getElementById("cartBadge");
  const totalItems = getTotalItems();

  // Update badge
  // KONDISI: If untuk menampilkan/menyembunyikan badge
  if (totalItems > 0) {
    cartBadge.textContent = `${totalItems} item`;
    cartBadge.classList.add("show");
  } else {
    cartBadge.classList.remove("show");
  }

  // KONDISI: If untuk status order berhasil
  if (isOrdered) {
    const subtotal = calculateCartTotal();
    const discount = getDiscount(subtotal);
    const finalTotal = subtotal - discount.amount;

    cartContainer.innerHTML = `
      <div class="order-success">
        <div class="success-icon">✅</div>
        <h3>Pesanan Berhasil!</h3>
        <p class="customer-name">Terima kasih, <strong>${customerName}</strong>!</p>
        <div class="order-number-box">
          <p>Nomor Pesanan</p>
          <p>${orderNumber}</p>
        </div>
        <div class="order-total-box">
          <p class="total">Total: ${formatCurrency(finalTotal)}</p>
          ${
            discount.percentage > 0
              ? `<p class="savings">Anda hemat ${formatCurrency(
                  discount.amount
                )}!</p>`
              : ""
          }
        </div>
        <button class="new-order-btn" onclick="handleNewOrder()">Pesan Lagi</button>
      </div>
    `;
    return;
  }

  // KONDISI: If untuk cart kosong
  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h3>Keranjang Kosong</h3>
        <p>Pilih kopi favorit Anda dari menu</p>
      </div>
    `;
    return;
  }

  // Render cart dengan items
  const subtotal = calculateCartTotal();
  const discount = getDiscount(subtotal);
  const finalTotal = subtotal - discount.amount;

  // PERULANGAN: Map untuk render cart items
  const cartItemsHTML = cart
    .map(
      (item, index) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <p class="cart-item-name">${item.coffee.name}</p>
        <p class="cart-item-details">${sizeOptions[item.size].label} × ${
        item.quantity
      }</p>
      </div>
      <div class="cart-item-actions">
        <span class="cart-item-price">${formatCurrency(item.itemTotal)}</span>
        <button class="remove-btn" onclick="removeFromCart(${index})">🗑️</button>
      </div>
    </div>
  `
    )
    .join("");

  cartContainer.innerHTML = `
    <div class="cart-input-group">
      <label>Nama Anda:</label>
      <input 
        type="text" 
        class="cart-input" 
        id="customerNameInput"
        placeholder="Masukkan nama..."
        value="${customerName}"
        oninput="customerName = this.value"
      >
    </div>
    
    <div class="cart-items">
      ${cartItemsHTML}
    </div>
    
    <div class="cart-summary">
      <div class="summary-row">
        <span>Subtotal (${cart.length} item)</span>
        <span>${formatCurrency(subtotal)}</span>
      </div>
      ${
        discount.percentage > 0
          ? `
        <div class="summary-row discount">
          <span>Diskon ${discount.percentage}%</span>
          <span>-${formatCurrency(discount.amount)}</span>
        </div>
      `
          : ""
      }
      <div class="summary-row total">
        <span>Total</span>
        <span>${formatCurrency(finalTotal)}</span>
      </div>
      ${
        discount.percentage === 0 && subtotal > 0
          ? `<p class="discount-info">💡 Belanja min. Rp50.000 untuk diskon 5%!</p>`
          : ""
      }
    </div>
    
    <button class="checkout-btn" onclick="handleCheckout()">Pesan Sekarang</button>
  `;
}

function attachMenuEventListeners() {
  document.querySelectorAll(".size-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const coffeeId = parseInt(this.dataset.coffeeId);
      const size = this.dataset.size;

      const card = this.closest(".coffee-card");
      card
        .querySelectorAll(".size-btn")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");

      updateCardPrice(coffeeId, size);
    });
  });

  document.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const coffeeId = parseInt(this.dataset.coffeeId);
      const action = this.dataset.action;
      const qtyElement = document.getElementById(`qty-${coffeeId}`);
      let currentQty = parseInt(qtyElement.textContent);

      if (action === "increase" && currentQty < 10) {
        currentQty++;
      } else if (action === "decrease" && currentQty > 1) {
        currentQty--;
      }

      qtyElement.textContent = currentQty;

      const card = document.querySelector(
        `.coffee-card[data-coffee-id="${coffeeId}"]`
      );
      const activeSize = card.querySelector(".size-btn.active").dataset.size;
      updateCardPrice(coffeeId, activeSize);
    });
  });

  document.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const coffeeId = parseInt(this.dataset.coffeeId);
      addToCart(coffeeId);
    });
  });
}

function updateCardPrice(coffeeId, size) {
  const coffee = coffeeMenu.find((c) => c.id === coffeeId);
  const qtyElement = document.getElementById(`qty-${coffeeId}`);
  const priceElement = document.getElementById(`price-${coffeeId}`);
  const quantity = parseInt(qtyElement.textContent);
  const price = calculatePrice(coffee.basePrice, size) * quantity;
  priceElement.textContent = formatCurrency(price);
}

function addToCart(coffeeId) {
  const coffee = coffeeMenu.find((c) => c.id === coffeeId);
  const card = document.querySelector(
    `.coffee-card[data-coffee-id="${coffeeId}"]`
  );
  const size = card.querySelector(".size-btn.active").dataset.size;
  const quantity = parseInt(
    document.getElementById(`qty-${coffeeId}`).textContent
  );
  const itemTotal = calculatePrice(coffee.basePrice, size) * quantity;

  const newItem = {
    coffee,
    size,
    quantity,
    itemTotal,
  };

  cart.push(newItem);

  document.getElementById(`qty-${coffeeId}`).textContent = "1";
  updateCardPrice(coffeeId, size);

  showToast(`${quantity}x ${coffee.name} (${size}) ditambahkan! 🎉`);

  renderCart();
}

window.removeFromCart = function (index) {
  cart.splice(index, 1);
  showToast("Item dihapus dari keranjang");
  renderCart();
};

window.handleCheckout = function () {
  const nameInput = document.getElementById("customerNameInput");
  customerName = nameInput.value.trim();

  if (customerName === "") {
    alert("Silakan masukkan nama Anda!");
    nameInput.focus();
    return;
  }

  orderNumber = generateOrderNumber();
  isOrdered = true;
  renderCart();
};

window.handleNewOrder = function () {
  cart = [];
  isOrdered = false;
  orderNumber = "";
  customerName = "";
  renderCart();
};

document.addEventListener("DOMContentLoaded", function () {
  renderMenu();
  renderCart();
});
