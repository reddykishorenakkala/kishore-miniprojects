document.addEventListener('DOMContentLoaded', () => {
    // State
    let state = {
        products: products,
        filters: {
            category: 'all',
            price: 1000,
            search: ''
        },
        sort: 'default'
    };

    // Elements
    const productsGrid = document.getElementById('products-grid');
    const resultsCount = document.getElementById('results-count');
    const searchInput = document.getElementById('search-input');
    const categoryInputs = document.querySelectorAll('input[name="category"]');
    const priceRange = document.getElementById('price-range');
    const priceValue = document.getElementById('price-value');
    const sortSelect = document.getElementById('sort-select');

    // Parse URL params for initial category
    const urlParams = new URLSearchParams(window.location.search);
    const initialCategory = urlParams.get('category');
    if (initialCategory) {
        state.filters.category = initialCategory;
        const radio = document.querySelector(`input[name="category"][value="${initialCategory}"]`);
        if (radio) radio.checked = true;
    }

    // Initial Render
    filterAndRender();

    // Event Listeners
    searchInput.addEventListener('input', (e) => {
        state.filters.search = e.target.value.toLowerCase();
        filterAndRender();
    });

    categoryInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            state.filters.category = e.target.value;
            filterAndRender();
        });
    });

    priceRange.addEventListener('input', (e) => {
        state.filters.price = parseInt(e.target.value);
        priceValue.textContent = formatPrice(state.filters.price);
        filterAndRender();
    });

    sortSelect.addEventListener('change', (e) => {
        state.sort = e.target.value;
        filterAndRender();
    });

    function filterAndRender() {
        let filtered = products.filter(product => {
            const matchSearch = product.name.toLowerCase().includes(state.filters.search) ||
                product.description.toLowerCase().includes(state.filters.search);
            const matchCategory = state.filters.category === 'all' || product.category === state.filters.category;
            const matchPrice = product.price <= state.filters.price;

            return matchSearch && matchCategory && matchPrice;
        });

        // Sort
        if (state.sort === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (state.sort === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (state.sort === 'rating') {
            filtered.sort((a, b) => b.rating - a.rating);
        }

        renderProducts(filtered);
    }

    function renderProducts(items) {
        resultsCount.textContent = `Showing ${items.length} products`;

        if (items.length === 0) {
            productsGrid.innerHTML = '<p class="text-center col-span-full">No products found matching your criteria.</p>';
            return;
        }

        productsGrid.innerHTML = items.map(product => `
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
});
