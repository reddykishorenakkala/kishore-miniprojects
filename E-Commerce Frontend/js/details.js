document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (!productId) {
        window.location.href = 'products.html';
        return;
    }

    const product = products.find(p => p.id === productId);

    if (!product) {
        document.getElementById('product-details').innerHTML = '<div class="text-center">Product not found</div>';
        return;
    }

    renderProductDetails(product);
    renderRelatedProducts(product.category, product.id);
});

function renderProductDetails(product) {
    const container = document.getElementById('product-details');

    container.innerHTML = `
        <div class="detail-image-container">
            <img src="${product.image}" alt="${product.name}" class="detail-image">
        </div>
        <div class="detail-info">
            <div class="product-category" style="margin-bottom: 0.5rem; text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em;">${product.category}</div>
            <h1>${product.name}</h1>
            <div class="detail-meta">
                <div class="detail-rating">
                    <span>${getStarRating(product.rating)}</span>
                    <span style="color: var(--text-light)">(${product.rating} Reviews)</span>
                </div>
                <div class="text-light">|</div>
                <div class="text-light">In Stock</div>
            </div>
            
            <div class="detail-price">${formatPrice(product.price)}</div>
            <p class="detail-description">${product.description}</p>
            
            <div class="detail-actions">
                <button class="btn btn-primary btn-lg" onclick="addToCart(${product.id})" style="padding: 1rem 3rem; font-size: 1.1rem;">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `;

    // Update document title
    document.title = `${product.name} | ModernShop`;
}

function renderRelatedProducts(category, currentId) {
    const container = document.getElementById('related-products');

    // Get up to 4 products in same category, excluding current one
    const related = products
        .filter(p => p.category === category && p.id !== currentId)
        .slice(0, 4);

    if (related.length === 0) {
        document.querySelector('.section-title').style.display = 'none';
        return;
    }

    container.innerHTML = related.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-title"><a href="product-details.html?id=${product.id}">${product.name}</a></h3>
                <div class="product-rating">
                    ${getStarRating(product.rating)} <span>(${product.rating})</span>
                </div>
                <div class="product-price-row">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <button class="btn btn-primary btn-add-cart" onclick="addToCart(${product.id})">
                        <i class="fas fa-cart-plus"></i> Add
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function getStarRating(rating) {
    const stars = Math.round(rating);
    let html = '';
    for (let i = 0; i < 5; i++) {
        if (i < stars) {
            html += '<i class="fas fa-star"></i>';
        } else {
            html += '<i class="far fa-star"></i>';
        }
    }
    return html;
}
