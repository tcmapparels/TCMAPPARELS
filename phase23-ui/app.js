"use strict";

const $ = (id) => document.getElementById(id);

let token = null;
let addressId = null;
let checkoutKey = null;
let orders = [];
let busy = false;
let cartReady = false;

// ==========================================
// DISPLAY MESSAGES
// ==========================================

function showMessage(text, type = "") {
  const box = $("message");

  box.hidden = false;
  box.textContent = text;
  box.className = "message " + type;
}

// ==========================================
// INR CURRENCY FORMAT
// ==========================================

function money(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });
}

// ==========================================
// API REQUEST
// ==========================================

async function api(path, body, extraHeaders = {}) {

  const headers = {
    ...extraHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers,

    body: body === undefined
      ? undefined
      : JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || "Request failed"
    );
  }

  return data;
}

// ==========================================
// BUTTON CONTROLS
// ==========================================

function updateButtons() {

  const selected = orders.find(
    order => String(order.id) === $("orderSelect").value
  );

  $("loginButton").disabled = busy;

  $("placeOrder").disabled =
    busy || !cartReady;

  $("orderSelect").disabled = busy;

  $("payButton").disabled =
    busy ||
    !selected ||
    selected.status !== "PENDING" ||
    selected.paymentStatus !== "PENDING";

  $("checkPayment").disabled =
    busy || !selected;

  $("payButton").textContent = selected
    ? `Pay ${money(selected.totalAmount)}`
    : "Pay with Razorpay";
}

async function run(action) {

  if (busy) return;

  busy = true;

  updateButtons();

  showMessage("Processing...");

  try {

    await action();

  } catch (error) {

    showMessage(error.message, "error");

  } finally {

    busy = false;

    updateButtons();
  }
}

// ==========================================
// LOAD CUSTOMER ORDERS
// ==========================================

async function loadOrders(selectedId) {

  const data = await api("orders");

  orders = data.orders.filter(
    order => order.paymentMethod === "ONLINE"
  );

  const select = $("orderSelect");

  select.replaceChildren();

  if (!orders.length) {

    select.add(
      new Option("No online orders available", "")
    );

    return;
  }

  orders.forEach(order => {

    const option = new Option(
      `#${order.id} | ${money(order.totalAmount)} | ${order.paymentStatus}`,
      order.id
    );

    select.add(option);
  });

  if (selectedId) {
    select.value = String(selectedId);
  }
}

// ==========================================
// LOAD SHOPPING CART
// ==========================================

async function loadCart() {

  const cart = await api("cart");

  const container = $("cartItems");

  container.replaceChildren();

  if (!cart.items.length) {
    container.textContent = "Your cart is empty.";
  }

  cart.items.forEach(item => {

    const product = document.createElement("div");

    product.className = "product";

    const name = document.createElement("div");

    name.className = "product-name";
    name.textContent = item.name;

    const details = document.createElement("div");

    details.className = "product-details";

    details.textContent =
      `Size: ${item.size} | Quantity: ${item.quantity}`;

    const price = document.createElement("div");

    price.className = "product-details";

    price.textContent =
      `Total: ${money(item.lineTotal)}`;

    product.append(name, details, price);

    container.appendChild(product);
  });

  $("subtotal").textContent =
    money(cart.summary.subtotal);

  $("discount").textContent =
    "- " + money(cart.summary.discount);

  $("total").textContent =
    money(cart.summary.totalAmount);

  return cart;
}

// ==========================================
// LOAD DEFAULT ADDRESS
// ==========================================

async function loadAddress() {

  const data = await api("addresses/default");

  const address = data.address;

  if (!address) {

    $("addressBox").textContent =
      "Please add a default delivery address.";

    return;
  }

  addressId = address.id;

  $("addressBox").textContent = [
    address.fullName,
    address.phone,
    address.addressLine1,
    address.addressLine2,
    address.landmark,
    address.city,
    address.district,
    address.state,
    address.postalCode,
    address.country,
  ].filter(Boolean).join("\n");
}

// ==========================================
// CUSTOMER LOGIN
// ==========================================

$("loginForm").addEventListener("submit", event => {

  event.preventDefault();

  run(async () => {

    const email = $("email").value.trim();
    const password = $("password").value;

    $("password").value = "";

    const result = await api("auth/login", {
      email,
      password,
    });

    if (!result.token) {
      throw new Error("Login failed");
    }

    if (result.user?.role !== "CUSTOMER") {
      throw new Error("Customer account required");
    }

    token = result.token;

    await loadOrders();

    $("loginSection").hidden = true;
    $("checkoutSection").hidden = false;

    const cart = await loadCart();

    try {

      await loadAddress();

    } catch (error) {

      $("addressBox").textContent = error.message;
    }

    checkoutKey = crypto.randomUUID();

    cartReady = Boolean(
      cart.canCheckout && addressId
    );

    if (!cart.items.length) {

      showMessage(
        "Your cart is empty. You can check existing orders."
      );

    } else if (!addressId) {

      showMessage(
        "A default delivery address is required.",
        "error"
      );

    } else if (!cart.canCheckout) {

      showMessage(
        "Some cart items are unavailable.",
        "error"
      );

    } else {

      showMessage(
        "Checkout ready. Review your order.",
        "success"
      );
    }
  });
});

// ==========================================
// PLACE ONLINE ORDER
// ==========================================

$("placeOrder").addEventListener("click", () => {

  run(async () => {

    if (!cartReady || !addressId) {
      throw new Error("Checkout is unavailable");
    }

    const result = await api(
      "orders",

      {
        addressId,
        paymentMethod: "ONLINE",
      },

      {
        "Idempotency-Key": checkoutKey,
      }
    );

    cartReady = false;

    const order = result.order;

    await loadOrders(order.id);

    $("cartItems").textContent =
      `Order #${order.id} created. Stock reserved.`;

    $("placeOrder").textContent = "Order Placed";

    showMessage(
      `Order #${order.id} created successfully. Proceed to payment.`,
      "success"
    );
  });
});

// ==========================================
// LOAD RAZORPAY CHECKOUT
// ==========================================

function loadRazorpay() {

  if (window.Razorpay) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {

    const script = document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = resolve;

    script.onerror = () => {
      reject(
        new Error("Unable to load Razorpay Checkout")
      );
    };

    document.head.appendChild(script);
  });
}

// ==========================================
// VERIFY PAYMENT
// ==========================================

async function checkStatus(orderId, paymentData) {

  const result = await api(
    paymentData
      ? `payments/${orderId}/verify`
      : `payments/${orderId}/sync`,

    paymentData || {}
  );

  await loadOrders(orderId);

  if (result.refundReview) {

    showMessage(
      "Late payment detected. Refund review required.",
      "error"
    );

  } else if (result.paymentStatus === "PAID") {

    showMessage(
      `Payment successful! Order #${orderId} is ${result.status}.`,
      "success"
    );

  } else if (result.status === "CANCELLED") {

    showMessage(
      "Order expired or cancelled.",
      "error"
    );

  } else if (result.attempt === "FAILED") {

    showMessage(
      "Payment failed. Please retry the same order.",
      "error"
    );

  } else {

    showMessage(
      "Payment pending. Check the payment status again."
    );
  }
}

// ==========================================
// OPEN RAZORPAY PAYMENT
// ==========================================

$("payButton").addEventListener("click", () => {

  run(async () => {

    const orderId = $("orderSelect").value;

    if (!orderId) {
      throw new Error("Please select an order");
    }

    await loadRazorpay();

    const payment = await api(
      `payments/${orderId}/start`,
      {}
    );

    if (!payment.key.startsWith("rzp_test_")) {
      throw new Error("Test payment keys required");
    }

    showMessage("Opening Razorpay Checkout...");

    const response = await new Promise(resolve => {

      const options = {

        key: payment.key,

        amount: payment.amount,

        currency: payment.currency,

        order_id: payment.order_id,

        name: "TCM APPARELS",

        description: `Test Order #${orderId}`,

        timeout: payment.timeout,

        theme: {
          color: "#111111",
        },

        handler: function (result) {
          resolve(result);
        },

        modal: {
          ondismiss: function () {
            resolve(null);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", () => {

        showMessage(
          "Payment attempt failed. Retry or close checkout.",
          "error"
        );
      });

      razorpay.open();
    });

    await checkStatus(orderId, response);
  });
});

// ==========================================
// MANUAL PAYMENT STATUS CHECK
// ==========================================

$("checkPayment").addEventListener("click", () => {

  run(async () => {

    const orderId = $("orderSelect").value;

    if (!orderId) {
      throw new Error("Select an order first");
    }

    await checkStatus(orderId);
  });
});

$("orderSelect").addEventListener(
  "change",
  updateButtons
);

updateButtons();
// ==========================================
// ADD TEST PRODUCT TO CART
// ==========================================

$("addProduct").addEventListener("click", () => {

  run(async () => {

    if (!token) {
      throw new Error("Please login again");
    }

    await api("cart/add", {
      variantId: 2,
      quantity: 1
    });

    const cart = await loadCart();

    if (!addressId) {
      await loadAddress();
    }

    checkoutKey = crypto.randomUUID();

    cartReady = Boolean(
      cart.canCheckout && addressId
    );

    $("placeOrder").textContent = "Place Test Order";

    showMessage(
      "Product added to cart successfully!",
      "success"
    );

  });

});