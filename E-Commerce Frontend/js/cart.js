document.addEventListener('DOMContentLoaded', () => {
    // Rely on global 'cart' from main.js
    renderCart();
});

function renderCart() {
    const container = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('subtotal');
    const totalEl = document.getElementById('total');

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="text-center" style="padding: 2rem;">
                <i class="fas fa-shopping-cart" style="font-size: 3rem; color: var(--text-light); margin-bottom: 1rem;"></i>
                <p>Your cart is empty.</p>
                <a href="products.html" class="btn btn-primary" style="margin-top: 1rem;">Start Shopping</a>
            </div>
        `;
        subtotalEl.textContent = formatPrice(0);
        totalEl.textContent = formatPrice(0);
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="item-image">
            <div class="item-details">
                <h3 class="item-title"><a href="product-details.html?id=${item.id}">${item.name}</a></h3>
                <div class="item-category">${item.category}</div>
                <div class="item-price">${formatPrice(item.price)}</div>
            </div>
            <div class="item-controls">
                <div class="quantity-control">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <input type="number" class="item-input" value="${item.quantity}" readonly>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <button class="remove-btn" onclick="removeItem(${item.id})">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `).join('');

    // Calculate Totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    subtotalEl.textContent = formatPrice(subtotal);
    totalEl.textContent = formatPrice(subtotal); // Free shipping
}

function updateQuantity(productId, newQty) {
    if (newQty < 1) return;

    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity = newQty;
        saveCart();
        renderCart();
        updateCartCount(); // Global function in main.js
    }
}

function removeItem(productId) {
    if (confirm('Are you sure you want to remove this item?')) {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
        renderCart();
        updateCartCount();
        showToast('Item removed from cart');
    }
}
