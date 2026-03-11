document.addEventListener('DOMContentLoaded', () => {

    // 0. Inject Global Site Content from LocalStorage
    const storedContent = localStorage.getItem('fuegoCorteContent');
    if (storedContent) {
        const content = JSON.parse(storedContent);

        function trySetText(id, text) {
            const el = document.getElementById(id);
            if (el && text) el.innerHTML = text; // innerHTML allows formatting like <br>
        }

        // Home hero section
        trySetText('global-home-subtitle', content.home.subtitle);
        trySetText('global-home-title', content.home.title);
        trySetText('global-home-text', content.home.text);

        // Home features
        trySetText('global-feat1-title', content.home.feat1Title);
        trySetText('global-feat1-text', content.home.feat1Text);
        trySetText('global-feat2-title', content.home.feat2Title);
        trySetText('global-feat2-text', content.home.feat2Text);
        trySetText('global-feat3-title', content.home.feat3Title);
        trySetText('global-feat3-text', content.home.feat3Text);

        // Home Testimonial
        trySetText('global-test-quote', content.home.testQuote);
        trySetText('global-test-author', content.home.testAuthor);

        // About us paragraphs
        trySetText('global-about-p1', content.about.p1);
        trySetText('global-about-p2', content.about.p2);

        // Contact
        trySetText('global-contact-address', content.contact.address);
        trySetText('global-contact-hours', content.contact.hours);
        trySetText('global-contact-phone', content.contact.phone);
        trySetText('global-contact-email', content.contact.email);

        // Images
        const aboutImgEl = document.getElementById('global-about-img');
        if (aboutImgEl && content.about.img) {
            aboutImgEl.src = content.about.img;
        }

        // Dynamic Styles for Hero Background
        let dynamicCss = '';
        if (content.home.bgImg) {
            dynamicCss += `.hero-section { background-image: url('${content.home.bgImg}') !important; }\n`;
        }

        // Theme Variables
        const storedTheme = localStorage.getItem('fuegoCorteTheme');
        if (storedTheme) {
            const theme = JSON.parse(storedTheme);
            dynamicCss += `
            :root {
                --primary-red: ${theme.colorRed};
                --secondary-wood: ${theme.colorWood};
                --wood-light: ${theme.colorWood};
                --dark-bg: ${theme.colorDarkBg};
                --black: ${theme.colorBlack};
                --text-light: ${theme.colorTextLight};
                --text-muted: ${theme.colorTextMuted};
                --accent-red: ${theme.colorRed};
            }
            .page-background { background-color: ${theme.colorDarkBg}; }
            .home-page { background-color: ${theme.colorDarkBg}; }
            .admin-body { background-color: ${theme.colorDarkBg}; }
            .glass-section { background-color: rgba(255,255,255,0.02); }
            `;
        }

        if (dynamicCss) {
            const style = document.createElement('style');
            style.innerHTML = dynamicCss;
            document.head.appendChild(style);
        }
    }
    const navbar = document.querySelector('.navbar');

    // Check if not already scrolled by default (like in subpages)
    if (navbar && !navbar.classList.contains('scrolled')) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // 2. Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }

    // 3. Form submission simulation
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;

            submitBtn.textContent = 'Enviando Mensaje...';
            submitBtn.disabled = true;

            // Simulate network request
            setTimeout(() => {
                contactForm.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                if (formMessage) {
                    formMessage.textContent = '¡Gracias! Hemos recibido tu mensaje. Nos pondremos en contacto a la brevedad.';
                    formMessage.classList.add('success');

                    setTimeout(() => {
                        formMessage.style.opacity = '0';
                        setTimeout(() => {
                            formMessage.classList.remove('success');
                            formMessage.style.opacity = '1';
                            formMessage.textContent = '';
                        }, 300);
                    }, 5000);
                }
            }, 1200);
        });
    }

    // 4. Scroll reveal animation for elements (fade-in-up)
    const elementInView = (el, dividend = 1.1) => {
        const elementTop = el.getBoundingClientRect().top;
        return (elementTop <= (window.innerHeight || document.documentElement.clientHeight) / dividend);
    };

    const handleScrollAnimation = () => {
        const fadeElements = document.querySelectorAll('.fade-in-up');
        fadeElements.forEach((el) => {
            if (elementInView(el, 1.15)) {
                el.classList.add('visible');
            }
        })
    }

    // Trigger animations on load and scroll
    handleScrollAnimation();
    window.addEventListener('scroll', handleScrollAnimation);

    // 5. Dynamic Catalog with 30+ Products & Modal Logic
    const catalogGrid = document.getElementById('catalogGrid');

    // Array of 30+ Products with COP prices and extra details (Default Data)
    let productsDB = [];

    async function loadProducts() {
        try {
            const res = await fetch('http://localhost:8080/api/products');
            productsDB = await res.json();
            renderCatalogGrid();
        } catch (e) {
            console.error('Error fetching products from Access DB:', e);
        }
    }

    // Helper: format COP
    const formatCOP = (val) => '$' + val.toLocaleString('es-CO');

    function renderCatalogGrid() {
        if (!catalogGrid) return;
        catalogGrid.innerHTML = ''; // clear

        productsDB.forEach(prod => {
            const card = document.createElement('div');
            card.className = `product-card catalog-item fade-in-up`;
            card.setAttribute('data-category', prod.category);

            // Format labels
            let tagLabel = 'Producto';
            if (prod.category === 'cortes') tagLabel = 'Cortes Vacunos';
            if (prod.category === 'cerdo') tagLabel = 'Cerdo / Pollo';
            if (prod.category === 'embutidos') tagLabel = 'Embutidos';
            if (prod.category === 'salsas') tagLabel = 'Salsas';
            if (prod.category === 'complementos') tagLabel = 'Extras';

            card.innerHTML = `
                <div class="card-img" style="background-image: url('${prod.img}');" onclick="openProductModal('${prod.id}')" style="cursor:pointer;">
                    <div class="magnify-icon">🔍</div>
                </div>
                <div class="card-body">
                    <div class="category-tag">${tagLabel}</div>
                    <h3 onclick="openProductModal('${prod.id}')" style="cursor:pointer;">${prod.name}</h3>
                    <p class="price">${formatCOP(prod.price)}</p>
                    <button class="btn secondary-btn add-btn" onclick="addToCart('${prod.id}', '${prod.name}', ${prod.price}, '${prod.img}')">Añadir al Carrito</button>
                </div>
            `;
            catalogGrid.appendChild(card);
        });
    }

    if (catalogGrid) {
        loadProducts();
    }

    // Modal Logic
    const productModal = document.getElementById('productModal');
    const modalImg = document.getElementById('modalImg');
    const modalCategory = document.getElementById('modalCategory');
    const modalTitle = document.getElementById('modalTitle');
    const modalPrice = document.getElementById('modalPrice');
    const modalDesc = document.getElementById('modalDesc');
    const modalIdeal = document.getElementById('modalIdeal');
    const modalPres = document.getElementById('modalPres');
    const modalAddBtn = document.getElementById('modalAddBtn');

    // Bind to window for onclick string use
    window.openProductModal = function (id) {
        if (!productModal) return;
        const prod = productsDB.find(p => p.id === id);
        if (!prod) return;

        modalImg.src = prod.img;

        // Tag label
        let tagLabel = 'Producto';
        if (prod.category === 'cortes') tagLabel = 'Cortes Vacunos';
        if (prod.category === 'cerdo') tagLabel = 'Cerdo / Pollo';
        if (prod.category === 'embutidos') tagLabel = 'Embutidos';
        if (prod.category === 'salsas') tagLabel = 'Salsas';
        if (prod.category === 'complementos') tagLabel = 'Extras';
        modalCategory.textContent = tagLabel;

        modalTitle.textContent = prod.name;
        modalPrice.textContent = formatCOP(prod.price);
        modalDesc.textContent = prod.desc;
        modalIdeal.textContent = prod.ideal;
        modalPres.textContent = prod.pres;

        // Dynamic onclick for the modal button
        modalAddBtn.onclick = function () {
            addToCart(prod.id, prod.name, prod.price, prod.img);
            closeProductModal();
        };

        productModal.classList.add('show');
    };

    window.closeProductModal = function () {
        if (productModal) productModal.classList.remove('show');
    };

    if (productModal) {
        const modalCloseBtn = productModal.querySelector('.close-modal-btn');
        modalCloseBtn.addEventListener('click', closeProductModal);

        // Close if clicking outside the content
        productModal.addEventListener('click', (e) => {
            if (e.target === productModal) {
                closeProductModal();
            }
        });
    }


    // Filtering Logic for dynamic grid
    const filterBtns = document.querySelectorAll('.filter-btn');

    if (filterBtns.length > 0 && catalogGrid) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');
                const catalogItems = document.querySelectorAll('.catalog-item'); // get live nodes

                catalogItems.forEach(item => {
                    if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'translateY(0)';
                        }, 50);
                    } else {
                        item.style.display = 'none';
                        item.style.opacity = '0';
                    }
                });
            });
        });
    }

    // =========================================
    // 6. SHOPPING CART LOGIC
    // =========================================

    let cart = JSON.parse(localStorage.getItem('fuegoCorteCart')) || [];

    const cartOverlay = document.getElementById('cartOverlay');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOpenBtns = document.querySelectorAll('.cart-toggle-btn');
    const cartCloseBtn = document.getElementById('cartCloseBtn');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotalPrices = document.querySelectorAll('#cartTotalPrice');
    const cartCountBadges = document.querySelectorAll('.cart-count-badge');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // UI functions
    function openCart() {
        if (cartOverlay && cartDrawer) {
            cartOverlay.classList.add('show');
            cartDrawer.classList.add('open');
            renderCart();
        }
    }

    function closeCart() {
        if (cartOverlay && cartDrawer) {
            cartOverlay.classList.remove('show');
            cartDrawer.classList.remove('open');
        }
    }

    if (cartOpenBtns) cartOpenBtns.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); openCart(); }));
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // Cart core functions window scoped for onclick handlers
    window.addToCart = function (id, name, price, image) {
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({ id, name, price, image, qty: 1 });
        }

        saveCart();
        openCart(); // Show drawer to confirm
    };

    window.updateQty = function (id, change) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.qty += change;
            if (item.qty <= 0) {
                cart = cart.filter(i => i.id !== id);
            }
            saveCart();
            renderCart();
        }
    };

    window.removeItem = function (id) {
        cart = cart.filter(i => i.id !== id);
        saveCart();
        renderCart();
    };

    function saveCart() {
        localStorage.setItem('fuegoCorteCart', JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCountBadges.forEach(badge => {
            badge.textContent = totalItems;
        });
    }

    function renderCart() {
        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="cart-empty-msg">Tu carrito está vacío.</p>';
        } else {
            cart.forEach(item => {
                total += item.price * item.qty;
                const itemHTML = `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                        <div class="cart-item-details">
                            <h4 class="cart-item-title">${item.name}</h4>
                            <div class="cart-item-price">$${item.price.toLocaleString('es-AR')}</div>
                            <div class="cart-item-controls">
                                <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
                                <span class="cart-item-qty">${item.qty}</span>
                                <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
                            </div>
                        </div>
                        <button class="cart-item-remove" onclick="removeItem('${item.id}')" title="Eliminar">🗑️</button>
                    </div>
                `;
                cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
            });
        }

        cartTotalPrices.forEach(priceEl => {
            priceEl.textContent = '$' + total.toLocaleString('es-AR');
        });
    }

    // Checkout via WhatsApp & API
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', async () => {
            if (cart.length === 0) {
                alert('El carrito está vacío. ¡Agrega productos primero!');
                return;
            }

            const originalText = checkoutBtn.textContent;
            checkoutBtn.textContent = 'Procesando...';
            checkoutBtn.disabled = true;

            try {
                // 1. Enviar el pedido firmemente a SQLite (/api/order)
                const payload = {
                    items: cart.map(item => ({
                        id: item.id,
                        qty: item.qty,
                        price: item.price
                    }))
                };
                
                const response = await fetch('http://localhost:8080/api/order', {
                    method: 'POST',
                    headers: { 
                        'Accept': 'application/json',
                        'Content-Type': 'application/json' 
                    },
                    body: JSON.stringify(payload)
                });
                
                const responseData = await response.json();
                
                if (!response.ok || responseData.error) {
                     console.error("Server API Checkout Error:", responseData);
                     alert("El servidor falló al guardar su compra: " + (responseData.error || "Error general"));
                     throw new Error('Server returned an error');
                }

                console.log("SUCCESS: Sale saved with ID:", responseData.venta_id);

                // 2. Preparamos el WhatsApp
                let message = "Hola Fuego & Corte! Acabo de realizar el siguiente pedido por la web:%0A%0A";
                let total = 0;

                cart.forEach(item => {
                    let subtotal = item.price * item.qty;
                    total += subtotal;
                    message += `- ${item.qty}x ${item.name} ($${item.price.toLocaleString('es-CO')} c/u)%0A`;
                });

                message += `%0A*Total Estimado: $${total.toLocaleString('es-CO')}*%0A%0A`;
                message += "¿Cuentan con espacio para envío?";

                const phone = "573106351291";
                const whatsappUrl = `https://wa.me/${phone}?text=${message}`;

                // 3. Limpiar el Carrito ya que fue procesado en BD
                cart = [];
                saveCart();
                renderCart();
                closeCart();

                // 4. Abrir WhatsApp (En un timeout por seguridad del UI)
                setTimeout(() => {
                    window.open(whatsappUrl, '_blank');
                }, 300);

            } catch (error) {
                console.error("Error Processing Order Frontend side:", error);
                alert('Hubo un error de conexión enviando los datos a nuestra base de datos. Intente nuevamente.');
            } finally {
                checkoutBtn.textContent = originalText;
                checkoutBtn.disabled = false;
            }
        });
    }

    // Init display on load
    updateCartCount();
});
