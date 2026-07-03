document.addEventListener('DOMContentLoaded', () => {
    // 1. Core State Handlers
    let cart = ShopNestStorage.get('cart', []);
    let wishlist = ShopNestStorage.get('wishlist', []);
    
    // 2. Application Init & Event Handlers
    initGlobalUX();
    initRouter();
    updateGlobalCounters();

    window.addEventListener('hashchange', initRouter);

    function initGlobalUX() {
        // Theme Engine
        const themeBtn = document.getElementById('theme-toggle');
        const root = document.documentElement;
        
        // Load preference
        const currentTheme = localStorage.getItem('sn_theme') || 'dark';
        root.setAttribute('data-theme', currentTheme);
        updateThemeIcon(currentTheme);

        themeBtn.addEventListener('click', () => {
            const activeTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', activeTheme);
            localStorage.setItem('sn_theme', activeTheme);
            updateThemeIcon(activeTheme);
            showToast(`Switched to ${activeTheme} mode`, 'success');
        });

        // Mobile Menu Toggles
        const openMenu = document.getElementById('mobile-menu-toggle');
        const closeMenu = document.getElementById('mobile-menu-close');
        const drawer = document.getElementById('mobile-drawer');

        openMenu?.addEventListener('click', () => drawer.classList.add('active'));
        closeMenu?.addEventListener('click', () => drawer.classList.remove('active'));
        
        // Hide drawer on clicking links
        document.querySelectorAll('.drawer-link').forEach(link => {
            link.addEventListener('click', () => drawer.classList.remove('active'));
        });

        // Instant Predictive Omnibox Search
        const searchInput = document.getElementById('global-search');
        const suggestionsBox = document.getElementById('search-suggestions');

        searchInput?.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (!query) {
                suggestionsBox.classList.add('hidden');
                return;
            }

            const matches = SHOPNEST_CATALOG.filter(p => p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query));
            
            if (matches.length === 0) {
                suggestionsBox.innerHTML = `<div class="suggestion-item" style="color:var(--text-secondary)">No items match your query.</div>`;
            } else {
                suggestionsBox.innerHTML = matches.map(p => `
                    <div class="suggestion-item" onclick="location.hash='#product-details?id=${p.id}'">
                        <img src="${p.image}" alt="${p.name}">
                        <div>
                            <div style="font-weight:600; font-size:0.85rem;">${p.name}</div>
                            <div style="font-size:0.75rem; color:var(--text-secondary);">$${p.price.toFixed(2)}</div>
                        </div>
                    </div>
                `).join('');
            }
            suggestionsBox.classList.remove('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-wrapper')) suggestionsBox?.classList.add('hidden');
        });

        // Back To Top Controller
        const btt = document.getElementById('back-to-top');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) btt.classList.add('visible');
            else btt.classList.remove('visible');
        });
        btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    function updateThemeIcon(theme) {
        const icon = document.getElementById('theme-toggle').querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    }

    // 3. Central Router View Switching Mapping Mechanics
    function initRouter() {
        const viewport = document.getElementById('router-viewport');
        const hashRaw = window.location.hash || '#home';
        const [hash, queryStr] = hashRaw.split('?');
        
        // Parse parameters out contextually
        const params = {};
        if (queryStr) {
            queryStr.split('&').forEach(part => {
                const [k, v] = part.split('=');
                params[k] = decodeURIComponent(v);
            });
        }

        // Match UI links highlighting state rules
        document.querySelectorAll('.nav-link').forEach(link => {
            if(link.getAttribute('href') === hash) link.classList.add('active');
            else link.classList.remove('active');
        });

        // Window Reset to optimize user layout entry
        window.scrollTo(0,0);

        // Core App Routing Map Table Layout Engine Switch
        switch (hash) {
            case '#home':
                renderHome(viewport);
                break;
            case '#products':
                renderProducts(viewport);
                break;
            case '#product-details':
                renderProductDetails(viewport, params.id);
                break;
            case '#cart':
                renderCart(viewport);
                break;
            case '#wishlist':
                renderWishlist(viewport);
                break;
            case '#about':
                renderAboutView(viewport);
                break;
            case '#contact':
                renderContactView(viewport);
                break;
            default:
                render404(viewport);
        }
    }

    function updateGlobalCounters() {
        document.getElementById('cart-count').textContent = cart.reduce((acc, item) => acc + item.qty, 0);
        document.getElementById('wishlist-count').textContent = wishlist.length;
    }

    // 4. View Template Assemblers
    function renderHome(container) {
        container.innerHTML = `
            <section class="hero-section animate-fade-in">
                <div class="hero-content">
                    <h1>Discover.<br>Shop. Experience.</h1>
                    <p>Welcome to the absolute baseline standard of minimalist digital commerce. Explore high-performance premium gear matching sleek aesthetic guidelines.</p>
                    <a href="#products" class="cta-btn">Explore Collections</a>
                </div>
                <div class="hero-visual">
                    <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80" alt="Premium Retail Look">
                </div>
            </section>

            <h2 class="section-title">The Curated Lineup</h2>
            <div class="product-grid" id="trending-grid"></div>
        `;
        
        // Populate standard trending home list grid
        const homeGrid = document.getElementById('trending-grid');
        renderProductCardTemplate(homeGrid, SHOPNEST_CATALOG.slice(0, 3));
    }

    function renderProducts(container) {
        container.innerHTML = `
            <div class="catalog-layout animate-fade-in">
                <aside class="filter-sidebar glass">
                    <div class="filter-group">
                        <h4>Category Profiles</h4>
                        <label><input type="checkbox" class="cat-filter" value="Audio"> Audio Gear</label>
                        <label><input type="checkbox" class="cat-filter" value="Wearables"> Wearables</label>
                        <label><input type="checkbox" class="cat-filter" value="Living"> High-End Living</label>
                        <label><input type="checkbox" class="cat-filter" value="Accessories"> Luxury Carry</label>
                    </div>
                    <div class="filter-group">
                        <h4>Price Boundary</h4>
                        <input type="range" id="price-range" class="price-slider" min="0" max="600" value="600">
                        <div style="display:flex; justify-content:space-between; margin-top:5px; font-size:0.85rem; color:var(--text-secondary);">
                            <span>$0</span>
                            <span id="price-max-label">$600</span>
                        </div>
                    </div>
                </aside>
                <div style="flex-grow:1;">
                    <div class="product-grid" id="catalog-grid"></div>
                </div>
            </div>
        `;

        const catalogGrid = document.getElementById('catalog-grid');
        const priceSlider = document.getElementById('price-range');
        const priceLabel = document.getElementById('price-max-label');
        const checks = document.querySelectorAll('.cat-filter');

        const applyFilters = () => {
            const maxPrice = parseFloat(priceSlider.value);
            priceLabel.textContent = `$${maxPrice}`;
            
            const selectedCats = Array.from(checks).filter(c => c.checked).map(c => c.value);

            const filtered = SHOPNEST_CATALOG.filter(p => {
                const matchPrice = p.price <= maxPrice;
                const matchCat = selectedCats.length === 0 || selectedCats.includes(p.category);
                return matchPrice && matchCat;
            });

            if (filtered.length === 0) {
                catalogGrid.innerHTML = `<div style="padding:4rem; text-align:center; color:var(--text-secondary); width:100%;">No items match your precise filters.</div>`;
            } else {
                renderProductCardTemplate(catalogGrid, filtered);
            }
        };

        priceSlider.addEventListener('input', applyFilters);
        checks.forEach(c => c.addEventListener('change', applyFilters));
        
        applyFilters(); // Initial render execution loop
    }

    function renderProductCardTemplate(targetGrid, productsList) {
        targetGrid.innerHTML = productsList.map(p => {
            const isInWishlist = wishlist.some(item => item.id === p.id);
            return `
                <div class="product-card">
                    <button class="card-wishlist-btn ${isInWishlist ? 'active' : ''}" data-id="${p.id}">
                        <i class="${isInWishlist ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                    </button>
                    <div class="product-img-holder" onclick="location.hash='#product-details?id=${p.id}'" style="cursor:pointer;">
                        <img src="${p.image}" alt="${p.name}" loading="lazy">
                    </div>
                    <div class="product-info">
                        <div class="product-category">${p.category}</div>
                        <div class="product-name" onclick="location.hash='#product-details?id=${p.id}'" style="cursor:pointer;">${p.name}</div>
                        <div class="product-meta">
                            <span class="product-price">$${p.price.toFixed(2)}</span>
                            <button class="add-cart-icon-btn quick-add-btn" data-id="${p.id}">
                                <i class="fa-solid fa-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Bind Functional Component Internal Events Closures
        targetGrid.querySelectorAll('.quick-add-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                mutateCartItems(id, 1);
            });
        });

        targetGrid.querySelectorAll('.card-wishlist-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                toggleWishlistState(id);
                e.currentTarget.classList.toggle('active');
                const heart = e.currentTarget.querySelector('i');
                heart.className = heart.className.includes('fa-regular') ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
            });
        });
    }

    function renderProductDetails(container, productId) {
        const product = SHOPNEST_CATALOG.find(p => p.id === productId);
        if(!product) {
            render404(container);
            return;
        }

        let specRows = '';
        for (const [key, value] of Object.entries(product.specs)) {
            specRows += `<div style="display:flex; justify-content:space-between; padding:0.8rem 0; border-bottom:1px solid var(--border-glass); font-size:0.95rem;">
                <span style="color:var(--text-secondary); font-weight:500;">${key}</span>
                <span style="font-weight:600;">${value}</span>
            </div>`;
        }

        container.innerHTML = `
            <div class="details-view-container animate-fade-in" style="padding-top:4rem;">
                <div class="cart-grid" style="grid-template-columns:1fr 1fr; gap:4rem;">
                    <div>
                        <img src="${product.image}" alt="${product.name}" style="width:100%; border-radius:20px; box-shadow:var(--card-shadow); max-height:550px; object-fit:cover;">
                    </div>
                    <div>
                        <span style="text-transform:uppercase; font-size:0.8rem; letter-spacing:1px; color:var(--text-secondary);">${product.category}</span>
                        <h1 style="font-size:2.5rem; font-weight:700; margin:0.5rem 0 1.5rem; letter-spacing:-1px;">${product.name}</h1>
                        <div style="font-size:1.8rem; font-weight:700; margin-bottom:2rem;">$${product.price.toFixed(2)}</div>
                        <p style="color:var(--text-secondary); line-height:1.7; margin-bottom:2.5rem; font-size:1.05rem;">${product.description}</p>
                        
                        <button id="detail-add-btn" class="cta-btn" style="width:100%; text-align:center; border:none; cursor:pointer; margin-bottom:3rem;">Add to Bag</button>
                        
                        <h3 style="font-size:1.2rem; margin-bottom:1rem; font-weight:600;">Technical Profiles</h3>
                        <div style="margin-bottom:2rem;">${specRows}</div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('detail-add-btn').addEventListener('click', () => {
            mutateCartItems(product.id, 1);
        });
    }

    function renderCart(container) {
        if(cart.length === 0) {
            container.innerHTML = `
                <div class="cart-view-container animate-fade-in" style="text-align:center; padding:6rem 2rem;">
                    <i class="fa-solid fa-bag-shopping" style="font-size:3.5rem; color:var(--text-secondary); margin-bottom:1.5rem;"></i>
                    <h2 style="font-size:1.8rem; font-weight:700; margin-bottom:1rem;">Your bag is empty</h2>
                    <p style="color:var(--text-secondary); margin-bottom:2rem;">Items you add to your shopping bag will appear here.</p>
                    <a href="#products" class="cta-btn">Continue Exploring</a>
                </div>
            `;
            return;
        }

        let total = 0;
        let rowHtml = cart.map(item => {
            const p = SHOPNEST_CATALOG.find(prod => prod.id === item.id);
            if (!p) return '';
            const lineTotal = p.price * item.qty;
            total += lineTotal;
            return `
                <div class="cart-item-row">
                    <div style="display:flex; align-items:center; gap:20px;">
                        <img src="${p.image}" alt="${p.name}">
                        <div>
                            <div style="font-weight:600; font-size:1.05rem;">${p.name}</div>
                            <div style="color:var(--text-secondary); font-size:0.9rem; margin-top:4px;">$${p.price.toFixed(2)}</div>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:40px;">
                        <div class="qty-control">
                            <button class="qty-btn dec-qty" data-id="${p.id}">-</button>
                            <span style="font-weight:600; font-size:0.95rem; min-width:20px; text-align:center;">${item.qty}</span>
                            <button class="qty-btn inc-qty" data-id="${p.id}">+</button>
                        </div>
                        <div style="font-weight:700; font-size:1.1rem; min-width:80px; text-align:right;">$${lineTotal.toFixed(2)}</div>
                        <button class="action-btn remove-cart-item" data-id="${p.id}" style="color:var(--text-secondary);"><i class="fa-regular fa-trash-can"></i></button>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="cart-view-container animate-fade-in">
                <h1 style="font-size:2.2rem; font-weight:700; letter-spacing:-1px; margin-bottom:2.5rem;">Review Your Bag</h1>
                <div class="cart-grid">
                    <div class="cart-items-list">${rowHtml}</div>
                    <div class="glass" style="padding:2rem; border-radius:16px; height:fit-content;">
                        <h3 style="font-size:1.2rem; margin-bottom:1.5rem; font-weight:600;">Summary</h3>
                        <div style="display:flex; justify-content:space-between; margin-bottom:1rem; color:var(--text-secondary);">
                            <span>Subtotal</span><span>$${total.toFixed(2)}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:1.5rem; color:var(--text-secondary);">
                            <span>Shipping</span><span>Complimentary</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; font-weight:700; font-size:1.2rem; border-top:1px solid var(--border-glass); padding-top:1.5rem; margin-bottom:2rem;">
                            <span>Total</span><span>$${total.toFixed(2)}</span>
                        </div>
                        <button id="checkout-trigger" class="cta-btn" style="width:100%; text-align:center; border:none; cursor:pointer;">Secure Checkout</button>
                    </div>
                </div>
            </div>
        `;

        // Bind Controls Inside Cart Context
        container.querySelectorAll('.inc-qty').forEach(b => b.addEventListener('click', (e) => mutateCartItems(e.target.getAttribute('data-id'), 1)));
        container.querySelectorAll('.dec-qty').forEach(b => b.addEventListener('click', (e) => mutateCartItems(e.target.getAttribute('data-id'), -1)));
        container.querySelectorAll('.remove-cart-item').forEach(b => b.addEventListener('click', (e) => removeProductFromCartArray(e.currentTarget.getAttribute('data-id'))));
        document.getElementById('checkout-trigger').addEventListener('click', () => {
            showToast('Order successfully captured! Resetting simulator state.', 'success');
            cart = [];
            ShopNestStorage.set('cart', cart);
            updateGlobalCounters();
            renderCart(container);
        });
    }

    function renderWishlist(container) {
        if(wishlist.length === 0) {
            container.innerHTML = `
                <div class="cart-view-container animate-fade-in" style="text-align:center; padding:6rem 2rem;">
                    <i class="fa-regular fa-heart" style="font-size:3.5rem; color:var(--text-secondary); margin-bottom:1.5rem;"></i>
                    <h2 style="font-size:1.8rem; font-weight:700; margin-bottom:1rem;">Your Wishlist is pristine</h2>
                    <p style="color:var(--text-secondary); margin-bottom:2rem;">Tap the heart on items you want to monitor over time.</p>
                    <a href="#products" class="cta-btn">View Products</a>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="cart-view-container animate-fade-in">
                <h1 style="font-size:2.2rem; font-weight:700; letter-spacing:-1px; margin-bottom:2.5rem;">Your Wishlist</h1>
                <div class="product-grid" id="wishlist-items-grid" style="padding:0;"></div>
            </div>
        `;
        const wishGrid = document.getElementById('wishlist-items-grid');
        const items = SHOPNEST_CATALOG.filter(p => wishlist.includes(p.id));
        renderProductCardTemplate(wishGrid, items);
    }

    function renderAboutView(container) {
        container.innerHTML = `
            <div class="cart-view-container animate-fade-in" style="max-width:800px; text-align:center; padding-top:4rem;">
                <h1 style="font-size:3rem; font-weight:700; letter-spacing:-1px; margin-bottom:1.5rem;">The Architecture of Craft</h1>
                <p style="color:var(--text-secondary); line-height:1.8; font-size:1.1rem; margin-bottom:2rem;">ShopNest is an exploratory retail paradigm built entirely with optimized vanilla web technologies. Our philosophy prioritizes hyper-minimalist micro-interactions, uncompromising device fluid responsiveness, and structured design token frameworks.</p>
                <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80" alt="Workspace" style="width:100%; border-radius:16px; margin-top:2rem;">
            </div>
        `;
    }

    function renderContactView(container) {
        container.innerHTML = `
            <div class="cart-view-container animate-fade-in" style="max-width:600px; padding-top:4rem;">
                <h1 style="font-size:2.5rem; font-weight:700; letter-spacing:-1px; margin-bottom:1rem; text-align:center;">Connect</h1>
                <p style="color:var(--text-secondary); text-align:center; margin-bottom:3rem;">Reach out to our global fulfillment desks using our automated secure portal below.</p>
                <form class="glass" style="padding:2.5rem; border-radius:16px; display:flex; flex-direction:column; gap:1.5rem;" onsubmit="event.preventDefault(); showToast('Inquiry logged securely.', 'success'); this.reset();">
                    <div>
                        <label style="display:block; margin-bottom:0.5rem; font-size:0.9rem; font-weight:500;">Ident Identity</label>
                        <input type="text" placeholder="Your full name" required style="width:100%; padding:0.8rem 1rem; border-radius:8px; border:1px solid var(--border-glass); background:var(--bg-primary); color:var(--text-primary);">
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:0.5rem; font-size:0.9rem; font-weight:500;">Digital Address</label>
                        <input type="email" placeholder="you@domain.com" required style="width:100%; padding:0.8rem 1rem; border-radius:8px; border:1px solid var(--border-glass); background:var(--bg-primary); color:var(--text-primary);">
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:0.5rem; font-size:0.9rem; font-weight:500;">Inquiry Body</label>
                        <textarea placeholder="Describe your inquiry protocol..." rows="5" required style="width:100%; padding:0.8rem 1rem; border-radius:8px; border:1px solid var(--border-glass); background:var(--bg-primary); color:var(--text-primary); resize:none;"></textarea>
                    </div>
                    <button type="submit" class="cta-btn" style="border:none; cursor:pointer; margin-top:1rem;">Transmit Payload</button>
                </form>
            </div>
        `;
    }

    function render404(container) {
        container.innerHTML = `
            <div style="text-align:center; padding:8rem 2rem;">
                <h1 style="font-size:6rem; font-weight:700; letter-spacing:-2px;">404</h1>
                <p style="color:var(--text-secondary); margin-bottom:2rem;">The requested digital viewport layout mapping layer cannot be calculated.</p>
                <a href="#home" class="cta-btn">Return Home Base</a>
            </div>
        `;
    }

    // 5. Reactive State Mutation Pipelines
    function mutateCartItems(id, delta) {
        const itemIndex = cart.findIndex(item => item.id === id);
        if (itemIndex > -1) {
            cart[itemIndex].qty += delta;
            if (cart[itemIndex].qty <= 0) {
                cart.splice(itemIndex, 1);
            }
        } else if (delta > 0) {
            cart.push({ id, qty: 1 });
        }
        
        ShopNestStorage.set('cart', cart);
        updateGlobalCounters();
        showToast('Shopping Bag updated securely', 'success');
        
        // Re-render contextually if active view is cart
        if(window.location.hash.split('?')[0] === '#cart') {
            renderCart(document.getElementById('router-viewport'));
        }
    }

    function removeProductFromCartArray(id) {
        cart = cart.filter(item => item.id !== id);
        ShopNestStorage.set('cart', cart);
        updateGlobalCounters();
        showToast('Product removed completely', 'error');
        if(window.location.hash.split('?')[0] === '#cart') {
            renderCart(document.getElementById('router-viewport'));
        }
    }

    function toggleWishlistState(id) {
        const idx = wishlist.indexOf(id);
        if(idx > -1) {
            wishlist.splice(idx, 1);
            showToast('Item deleted from Wishlist', 'error');
        } else {
            wishlist.push(id);
            showToast('Item saved to premium wishlist tracking', 'success');
        }
        ShopNestStorage.set('wishlist', wishlist);
        updateGlobalCounters();
    }
});