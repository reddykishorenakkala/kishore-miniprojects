document.addEventListener('DOMContentLoaded', () => {
    renderFeaturedProducts();
});

function renderFeaturedProducts() {
    const container = document.getElementById('featured-products');
    // Display first 4 products as featured
    const featured = products.slice(0, 4);

    container.innerHTML = featured.map(product => `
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
