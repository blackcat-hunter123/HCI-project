let cart = [];
let isLoggedIn = false;
let currentUsername = null; 

// --------------------------
// MODAL CONTROL FUNCTIONS
// --------------------------

function openModal(defaultForm = 'login') {
  document.getElementById('auth-modal').style.display = 'block';
  showForm(defaultForm);
}

function closeModal() {
  document.getElementById('auth-modal').style.display = 'none';
}

function showForm(formType) {
  const loginForm = document.getElementById('login-form-container');
  const signupForm = document.getElementById('signup-form-container');
  const loginTab = document.getElementById('modal-login-tab');
  const signupTab = document.getElementById('modal-signup-tab');

  if (formType === 'login') {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    loginTab.classList.remove('active');
    signupTab.classList.add('active');
  }
}

window.onclick = function(event) {
  const modal = document.getElementById('auth-modal');
  if (event.target === modal) {
    closeModal();
  }
}

function handleAuthLinkClick(event, formType) {
  event.preventDefault();
  openModal(formType);
}

// --------------------------
// CART FUNCTIONS
// --------------------------

function addToCart(item, price) {
  if (!isLoggedIn) {
    alert("Please log in or sign up to add items to your cart!");
    openModal('login'); 
    return;
  }
  
  const existingItem = cart.find(c => c.item === item);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ item, price, quantity: 1 });
  }

  updateCart();
  showAddCartMessage(item);
}

function updateCart() {
  const cartList = document.getElementById("cart-items");
  const totalDisplay = document.getElementById("total");

  cartList.innerHTML = "";
  let total = 0;

  cart.forEach((c, index) => {
    const itemTotal = c.price * c.quantity;
    total += itemTotal;
    
    const li = document.createElement("li");
    li.innerHTML = `
      ${c.item} x ${c.quantity} - Rs ${itemTotal.toFixed(2)} 
      <span>
        <button onclick="decreaseQuantity(${index})">-</button>
        <button onclick="increaseQuantity(${index})">+</button>
        <button onclick="removeItem(${index})">❌ Remove</button>
      </span>
    `;
    cartList.appendChild(li);
  });

  totalDisplay.textContent = `Total: Rs ${total.toFixed(2)}`;
}

function increaseQuantity(index) {
  cart[index].quantity += 1;
  updateCart();
}

function decreaseQuantity(index) {
  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
  } else {
    removeItem(index); 
  }
  updateCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  updateCart();
}

// --------------------------
// PLACE ORDER WITH OK & CANCEL
// --------------------------

function placeOrder() {
  if (!isLoggedIn) {
    alert("You must be logged in to place an order.");
    openModal('login');
    return;
  }

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  let totalAmount = 0;
  let billHTML = "<h3>🧾 Your Bill</h3><ul style='text-align:left; padding-left:20px;'>";

  cart.forEach(c => {
    const itemTotal = c.price * c.quantity;
    totalAmount += itemTotal;
    billHTML += `<li>${c.item} x ${c.quantity} = Rs ${itemTotal.toFixed(2)}</li>`;
  });

  billHTML += `</ul><p style='font-weight:600;'>Total: Rs ${totalAmount.toFixed(2)}</p>`;
  billHTML += `
    <div style="margin-top:15px;">
      <button id='confirm-order-btn' style='padding:10px 20px; cursor:pointer; margin-right:10px;'>OK</button>
      <button id='cancel-order-btn' style='padding:10px 20px; cursor:pointer;'>Cancel</button>
    </div>
  `;

  // Create popup div
  let popup = document.createElement("div");
  popup.style.position = "fixed";
  popup.style.top = "40%";
  popup.style.left = "50%";
  popup.style.transform = "translate(-50%, -50%)";
  popup.style.background = "white";
  popup.style.color = "black";
  popup.style.padding = "30px 50px";
  popup.style.border = "2px solid black";
  popup.style.borderRadius = "15px";
  popup.style.zIndex = 10000;
  popup.style.textAlign = "center";
  popup.style.fontWeight = "600";
  popup.style.fontSize = "18px";
  popup.innerHTML = billHTML;

  document.body.appendChild(popup);

  document.getElementById("confirm-order-btn").onclick = function() {
    // Save order in user history
    let history = JSON.parse(localStorage.getItem(currentUsername + "_history") || "[]");
    history.push({
      date: new Date().toLocaleString(),
      items: [...cart],
      total: totalAmount
    });
    localStorage.setItem(currentUsername + "_history", JSON.stringify(history));

    // Save order globally for admin panel
    const allOrders = JSON.parse(localStorage.getItem("allOrders") || "[]");
    allOrders.push({
      username: currentUsername,
      items: [...cart],
      total: totalAmount,
      date: new Date().toLocaleString(),
      status: "Pending"
    });
    localStorage.setItem("allOrders", JSON.stringify(allOrders));

    alert(`Thank you, ${currentUsername}! Your order has been placed 🍴`);
    cart = [];
    updateCart();
    popup.remove();
    window.location.hash = "#home";
  };

  document.getElementById("cancel-order-btn").onclick = function() {
    popup.remove(); // Simply close popup, do not save
  };
}

// --------------------------
// LOGIN & SIGNUP SYSTEM
// --------------------------

function signupUser(event) {
  event.preventDefault();
  const username = document.getElementById("signup-username").value.trim();
  const password = document.getElementById("signup-password").value;

  if (username.length < 3) { alert("Username must be at least 3 characters long."); return; }
  if (password.length < 6) { alert("Password must be at least 6 characters long."); return; }

  if (localStorage.getItem(username)) {
    alert("Username already exists!");
  } else {
    localStorage.setItem(username, password);
    alert("Signup successful! Please log in.");
    showForm('login');
  }

  document.getElementById("signup-username").value = "";
  document.getElementById("signup-password").value = "";
}

function loginUser(event) {
  event.preventDefault();
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  const storedPassword = localStorage.getItem(username);

  if (storedPassword && storedPassword === password) {
    isLoggedIn = true;
    currentUsername = username;
    closeModal();
    alert("Login successful! Welcome back, " + username + " 🍽️");
    updateNavLinks(); 
    window.location.hash = "#home"; 
  } else {
    alert("Invalid username or password!");
  }
  
  document.getElementById("login-password").value = ""; 
}

function logoutUser() {
  isLoggedIn = false;
  currentUsername = null;
  cart = [];
  updateCart();
  updateNavLinks();
  alert("You have been logged out.");
  window.location.hash = "#home"; 
}

function updateNavLinks() {
  const authLinksContainer = document.getElementById("auth-links-container");

  if (isLoggedIn) {
    authLinksContainer.innerHTML = `
      <span class="welcome-text">Hi, ${currentUsername}!</span>
      <a href="#" onclick="logoutUser()">Logout</a>
    `;
  } else {
    authLinksContainer.innerHTML = `
      <a id="nav-login" href="#" onclick="handleAuthLinkClick(event, 'login')">Login</a>
      <a id="nav-signup" href="#" onclick="handleAuthLinkClick(event, 'signup')">Sign Up</a>
    `;
  }
}

document.addEventListener('DOMContentLoaded', updateNavLinks);

// --------------------------
// POPUP MESSAGE FOR ADD TO CART
// --------------------------

function showAddCartMessage(item) {
  let popup = document.createElement("div");
  popup.style.position = "fixed";
  popup.style.top = "40%";
  popup.style.left = "50%";
  popup.style.transform = "translate(-50%, -50%)";
  popup.style.background = "white";
  popup.style.color = "black";
  popup.style.padding = "30px 50px";
  popup.style.border = "2px solid black";
  popup.style.borderRadius = "15px";
  popup.style.zIndex = 10000;
  popup.style.textAlign = "center";
  popup.style.fontWeight = "600";
  popup.style.fontSize = "18px";
  popup.textContent = `${item} added successfully`;

  document.body.appendChild(popup);

  setTimeout(() => {
    popup.remove();
  }, 1500);
}
 function loadHistory() {
    if (!isLoggedIn) {
      alert("Please log in to view your history.");
      openModal('login');
      return;
    }

    const container = document.getElementById("history-container");
    container.innerHTML = "";
    const history = JSON.parse(localStorage.getItem(currentUsername + "_history") || "[]");

    if (history.length === 0) {
      container.innerHTML = "<p id='history-empty'>No history yet.</p>";
      return;
    }

    history.forEach((order, index) => {
      const div = document.createElement("div");
      div.className = "history-order";
      div.innerHTML = `
        <strong>Date:</strong> ${order.date} <br>
        <strong>Items:</strong> ${order.items.map(i => i.item + " x " + i.quantity).join(", ")} <br>
        <strong>Total:</strong> Rs ${order.total.toFixed(2)} <br>
        <hr>
      `;
      container.appendChild(div);
    });
  }
