const menuToggle = document.getElementById("menu-toggle");
const menuClose = document.getElementById("menu-close");
const navLinks = document.querySelector(".nav-links-container");
const menuOverlay = document.getElementById("menu-overlay");

function openMenu(){
    navLinks.classList.add("active");
    menuOverlay.classList.add("active");

}
function closeMenu(){
    navLinks.classList.remove("active");
    menuOverlay.classList.remove("active");
}

menuToggle.addEventListener("click", openMenu);
menuClose.addEventListener("click", closeMenu);

navLinks.querySelectorAll("li").forEach((li) => {
    li.addEventListener("click", closeMenu);
});
menuOverlay.addEventListener("click", closeMenu);


// FORMULAIRE
emailjs.init({
  publicKey: "5hqvbA0sRKsRAlcee"
});

const SERVICE_ID = "service_fmctebi";
const TEMPLATE_ID = "template_ik1tlwm";

const PRICE = 4000;
const STORAGE_KEY = "cashmere-cart";

let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const colorOptions = document.querySelectorAll(".color-option");
const selectedColorText = document.getElementById("selected-color");

let selectedColor = "Noir";

const size = document.getElementById("size");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

/* delivery */
const wilayaSelect = document.getElementById("customer-wilaya");
const deliverySelect = document.getElementById("delivery-method");

/* adresse required or not */
const addressInput = document.getElementById("customer-address");

function updateAddressRequirement() {
  const isHomeDelivery = deliverySelect.value === "home";

  addressInput.required = isHomeDelivery;

  addressInput.previousElementSibling.textContent =
    isHomeDelivery ? "Adresse *" : "Adresse (facultatif)";
}

deliverySelect.addEventListener("change", updateAddressRequirement);

updateAddressRequirement();
// =============================================================

// COLOR
colorOptions.forEach(option => {
  option.addEventListener("click", () => {
    colorOptions.forEach(btn => btn.classList.remove("active"));

    option.classList.add("active");

    selectedColor = option.dataset.color;
    selectedColorText.textContent = selectedColor;
  });
});
// ========

function calculateDelivery() {
  const wilaya = wilayaSelect.value;
  const method = deliverySelect.value;

  if (!deliveryPrices[wilaya] || !method) return 0;

  
  return deliveryPrices[wilaya][method];
  
}

wilayaSelect.addEventListener("change", updateTotal);
deliverySelect.addEventListener("change", updateTotal);

function updateTotal() {
  const delivery = calculateDelivery();

  const productTotal = cart.reduce(
    (sum, item) => sum + item.quantity * PRICE,
    0
  );

  document.getElementById("delivery-price").textContent =
    formatPrice(delivery);

  document.getElementById("cart-total").textContent =
    formatPrice(productTotal + delivery);
}

// =============================================================

/* wilayas ne prenant pas en compte livraison au bureau */
wilayaSelect.addEventListener("change", () => {
  const officeOption = deliverySelect.querySelector(
    'option[value="office"]'
  );

  const homeOnly = homeOnlyWilayas.includes(wilayaSelect.value);

  officeOption.hidden = homeOnly;

  if (homeOnly && deliverySelect.value === "office") {
    deliverySelect.value = "";
  }

  updateTotal();
});
// =============================================================



function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(price) {
  return new Intl.NumberFormat("fr-FR").format(price) + " DA";
}

function renderCart() {
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.textContent = "Votre panier est vide.";
  }

  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "cart-item";

    //const description = document.createElement("span");
    //description.textContent =
    //  `${item.color} - ${item.size} - ${formatPrice(PRICE)} × ${item.quantity}`;

    const productInfo = document.createElement("div");
productInfo.className = "cart-product-info";

const colorSquare = document.createElement("span");
colorSquare.className = "cart-color-square";

const colors = {
  Noir: "#171717",
  Beige: "#EDE8D0",
  Camel: "#C19A6B",
  Moka: "#7B5B46",
  Gris: "#808080"
};

colorSquare.style.backgroundColor = colors[item.color] || "#ccc";

const description = document.createElement("div");
description.className = "cart-description";
description.innerHTML = `
  <strong>Manteau Victoria</strong>
  <span>${item.size}</span>
  <span>${item.color}</span>
  <strong>${formatPrice(PRICE)}</strong>
`;

productInfo.append(colorSquare, description);
// ========================================

    const controls = document.createElement("div");

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.type = "button";
    minus.onclick = () => {
      item.quantity--;

      if (item.quantity <= 0) {
        cart.splice(index, 1);
      }

      renderCart();
    };

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.type = "button";
    plus.onclick = () => {
      item.quantity++;
      renderCart();
    };

    const remove = document.createElement("button");
    remove.textContent = "Supprimer";
    remove.type = "button";
    remove.onclick = () => {
      cart.splice(index, 1);
      renderCart();
    };

    controls.append(minus, plus, remove);
    row.append(productInfo, controls);
    cartItems.appendChild(row);
  });

  const quantity = cart.reduce(
    (total, item) => total + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.quantity * PRICE, 0
  );

  cartCount.textContent = `(${quantity})`;
  //cartTotal.textContent = formatPrice(total);
  updateTotal();

  saveCart();
}

// Ajouter au panier
document.getElementById("add-to-cart").addEventListener("click", () => {
  const selectedSize = size.value;

  const existing = cart.find(item =>
    item.color === selectedColor &&
    item.size === selectedSize
  );

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      color: selectedColor,
      size: selectedSize,
      quantity: 1
    });
  }

  renderCart();

  document.getElementById("product-message").textContent =
    "Article ajouté au panier !";
});







// =============== Envoyer la commande par email ===============
document.getElementById("order-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = document.getElementById("order-message");
  const submitButton = document.getElementById("submit-order");

  if (cart.length === 0) {
    message.textContent = "Votre panier est vide.";
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.quantity * PRICE, 0
  );

  const orderDetails = cart.map(item =>
    `Manteau cachemire | Couleur: ${item.color} | Taille: ${item.size} | Quantité: ${item.quantity}`
  ).join("\n");

  const params = {
    customer_name: document.getElementById("customer-name").value.trim(),
    customer_firstname: document.getElementById("customer-firstname").value.trim(),
    customer_phone: document.getElementById("customer-phone").value.trim(),
    customer_wilaya: document.getElementById("customer-wilaya").value.trim(),
    customer_commune: document.getElementById("customer-commune").value.trim(),
    customer_address: document.getElementById("customer-address").value.trim(),
    customer_note: document.getElementById("customer-note").value.trim() || "Aucune",
    order_details: orderDetails,
    // order_total: formatPrice(total)
    order_total: total + calculateDelivery() + " DA"
  };

  submitButton.disabled = true;
  message.textContent = "Envoi de la commande...";

  /*try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, params);

    message.textContent = "Commande envoyée avec succès ! Merci.";
    cart = [];
    renderCart();
    event.target.reset();

  } catch (error) {
    console.error("Erreur EmailJS :", error);
    message.textContent = "Erreur lors de l'envoi. Réessayez.";

  } finally {
    submitButton.disabled = false;
  }*/
 try {
  await emailjs.send(SERVICE_ID, TEMPLATE_ID, params);

  cart = [];
  renderCart();
  event.target.reset();

  updateAddressRequirement();

  successPopup.classList.add("active");

} catch (error) {
  console.error("Erreur EmailJS :", error);
  message.textContent = "Erreur lors de l'envoi. Réessayez.";

} finally {
  submitButton.disabled = false;
}
});

renderCart();

const addToCartButton = document.getElementById("add-to-cart");

addToCartButton.addEventListener("click", () => {
  document.getElementById("cart-section").scrollIntoView({
    behavior: "smooth"
  });
});

const buyNowButton = document.getElementById("buy-now");

buyNowButton.addEventListener("click", () => {
  document.getElementById("store").scrollIntoView({
    behavior: "smooth"
  });
});


const goToManteaux = document.getElementById("to-manteaux");

goToManteaux.addEventListener("click", () => {
  document.getElementById("store").scrollIntoView({
    behavior: "smooth"
  });
});


const goToManteaux2 = document.getElementById("to-manteaux2");

goToManteaux2.addEventListener("click", () => {
  document.getElementById("store").scrollIntoView({
    behavior: "smooth"
  });
});


const successPopup = document.getElementById("success-popup");
const closePopup = document.getElementById("close-popup");

closePopup.addEventListener("click", () => {
  successPopup.classList.remove("active");
});


















const carousel = document.getElementById("carousel-images");
const images = carousel.querySelectorAll("img");
const dotsContainer = document.getElementById("carousel-dots");

const prevBtn = document.querySelector(".carousel-btn.prev");
const nextBtn = document.querySelector(".carousel-btn.next");

// Créer les points
images.forEach((img, index) => {
    const dot = document.createElement("button");

    dot.className = "carousel-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Afficher l'image ${index + 1}`);

    dot.addEventListener("click", () => {
        carousel.scrollTo({
            left: index * carousel.clientWidth,
            behavior: "smooth"
        });
    });

    dotsContainer.appendChild(dot);
});

const dots = dotsContainer.querySelectorAll(".carousel-dot");

// Mettre à jour le point actif
function updateDots() {
    const index = Math.round(carousel.scrollLeft / carousel.clientWidth);

    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
    });
}

// Flèches
nextBtn.addEventListener("click", () => {
    carousel.scrollBy({
        left: carousel.clientWidth,
        behavior: "smooth"
    });
});

prevBtn.addEventListener("click", () => {
    carousel.scrollBy({
        left: -carousel.clientWidth,
        behavior: "smooth"
    });
});

carousel.addEventListener("scroll", updateDots);

updateDots();