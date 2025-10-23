let cart = [];
// Variable to track user login status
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

// Function to switch between Login and Signup forms inside the modal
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
  } else if (formType === 'signup') {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    loginTab.classList.remove('active');
    signupTab.classList.add('active');
  }
}

// Close the modal if the user clicks anywhere outside of it
window.onclick = function(event) {
  const modal = document.getElementById('auth-modal');
  if (event.target === modal) {
    closeModal();
  }
}

// Handler for Login/Signup links to open the modal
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
  
  // Find if the item is already in the cart to handle quantity
  const existingItem = cart.find(c => c.item === item);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ item, price, quantity: 1 });
  }

  updateCart();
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

function placeOrder() {
  if (!isLoggedIn) {
    alert("You must be logged in to place an order.");
    openModal('login'); // Require login
    return;
  }

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  
  // Simulating an order submission
  alert(`Thank you, ${currentUsername}! Your order of Rs ${document.getElementById('total').textContent.replace('Total: Rs ', '')} has been placed 🍴`);
  
  // Clear cart and reset
  cart = [];
  updateCart();
  window.location.hash = "#home";
}

function scrollToMenu() {
  document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
}


// --------------------------
// LOGIN & SIGNUP SYSTEM
// --------------------------

function signupUser(event) {
  event.preventDefault();
  const username = document.getElementById("signup-username").value.trim();
  const password = document.getElementById("signup-password").value;

  // Basic client-side validation
  if (username.length < 3) {
    alert("Username must be at least 3 characters long.");
    return;
  }
  if (password.length < 6) {
    alert("Password must be at least 6 characters long.");
    return;
  }

  if (localStorage.getItem(username)) {
    alert("Username already exists!");
  } else {
    // NOTE: localStorage is used for simple demo purposes only!
    localStorage.setItem(username, password);
    alert("Signup successful! Please log in.");
    showForm('login'); // Switch to login form after successful signup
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
    // Update login state on success
    isLoggedIn = true;
    currentUsername = username;

    closeModal(); // Close the modal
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
  cart = []; // Clear cart on logout
  updateCart();
  updateNavLinks();
  alert("You have been logged out.");
  window.location.hash = "#home"; 
}

// Function to update navigation based on login status
function updateNavLinks() {
  const authLinksContainer = document.getElementById("auth-links-container");

  if (isLoggedIn) {
    // Show welcome message and logout
    authLinksContainer.innerHTML = `
      <span class="welcome-text">Hi, ${currentUsername}!</span>
      <a href="#" onclick="logoutUser()">Logout</a>
    `;
  } else {
    // Show login and signup, linked to the new modal handler
    authLinksContainer.innerHTML = `
      <a id="nav-login" href="#" onclick="handleAuthLinkClick(event, 'login')">Login</a>
      <a id="nav-signup" href="#" onclick="handleAuthLinkClick(event, 'signup')">Sign Up</a>
    `;
  }
}

// Initialize the navigation state on page load
document.addEventListener('DOMContentLoaded', updateNavLinks);