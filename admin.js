document.addEventListener('DOMContentLoaded', () => {

    // 0. Login & Session Management
    const loginOverlay = document.getElementById('adminLoginOverlay');
    const mainContainer = document.getElementById('adminMainContainer');
    const loginForm = document.getElementById('adminLoginForm');
    const loginError = document.getElementById('loginErrorMsg');
    const logoutBtn = document.getElementById('logoutBtn');

    if (sessionStorage.getItem('fuegoAdminAuth') === 'true') {
        if (loginOverlay) loginOverlay.style.display = 'none';
        if (mainContainer) mainContainer.style.display = 'block';
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('loginUser').value.trim();
            const pass = document.getElementById('loginPass').value.trim();
            if (user === 'admin' && pass === 'fuego2026') {
                sessionStorage.setItem('fuegoAdminAuth', 'true');
                loginOverlay.style.opacity = '0';
                setTimeout(() => {
                    loginOverlay.style.display = 'none';
                    mainContainer.style.display = 'block';
                }, 300);
            } else {
                loginError.style.display = 'block';
                document.getElementById('loginPass').value = '';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('fuegoAdminAuth');
            window.location.reload();
        });
    }

    // 0.5 Image Helper
    function processImageInput(fileInputId, hiddenInputId) {
        const fileInput = document.getElementById(fileInputId);
        const hiddenInput = document.getElementById(hiddenInputId);
        if (!fileInput || !hiddenInput) return;

        fileInput.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (!file) { hiddenInput.value = ""; return; }

            const reader = new FileReader();
            reader.onload = function (event) {
                const img = new Image();
                img.onload = function () {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 1000;
                    const MAX_HEIGHT = 1000;
                    let width = img.width;
                    let height = img.height;

                    if (width > height && width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    } else if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    hiddenInput.value = canvas.toDataURL('image/jpeg', 0.8);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    processImageInput('adminImgFile', 'adminImgBase64');
    processImageInput('gc-homeBgFile', 'gc-homeBgBase64');
    processImageInput('gc-aboutImgFile', 'gc-aboutImgBase64');

    // 1. Initial Data Setup
    let currentProducts = [];

    async function getProducts() {
        try {
            const res = await fetch('http://localhost:8080/api/products');
            currentProducts = await res.json();
            renderTable();
        } catch (e) {
            console.error('Error with API:', e);
        }
    }

    const tableBody = document.getElementById('adminTableBody');
    const totalSpan = document.getElementById('totalProducts');
    const form = document.getElementById('adminForm');
    const resetBtn = document.getElementById('resetDBBtn');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const saveBtn = document.getElementById('saveBtn');

    // DOM Form Fields
    const fId = document.getElementById('adminProdId');
    const fName = document.getElementById('adminName');
    const fPrice = document.getElementById('adminPrice');
    const fCat = document.getElementById('adminCategory');
    const fDesc = document.getElementById('adminDesc');
    const fIdeal = document.getElementById('adminIdeal');
    const fPres = document.getElementById('adminPres');
    const fImgFile = document.getElementById('adminImgFile');
    const fImgBase64 = document.getElementById('adminImgBase64');

    function renderTable() {
        if (!tableBody) return;
        tableBody.innerHTML = '';
        totalSpan.textContent = currentProducts.length;

        currentProducts.forEach(prod => {
            const tr = document.createElement('tr');

            // Format category for display
            let catDisplay = prod.category;
            if (catDisplay === 'cortes') catDisplay = 'Vacuno';
            if (catDisplay === 'cerdo') catDisplay = 'Cerdo/Aves';
            if (catDisplay === 'embutidos') catDisplay = 'Embutidos';

            tr.innerHTML = `
                <td><img src="${prod.img}" alt="${prod.name}"></td>
                <td><strong>${prod.name}</strong></td>
                <td><span class="category-tag">${catDisplay}</span></td>
                <td>$${Number(prod.price).toLocaleString('es-CO')}</td>
                <td>
                    <div class="action-btns">
                        <button class="icon-btn edit" onclick="editProduct('${prod.id}')" title="Editar">✏️</button>
                        <button class="icon-btn delete" onclick="deleteProduct('${prod.id}')" title="Eliminar">🗑️</button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }

    if (tableBody) getProducts();

    // Auto-generate ID (simple fallback without UUID library)
    const generateId = () => 'p_' + Math.random().toString(36).substr(2, 9);

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const isEdit = fId.value.trim() !== '';

            // Handle Image logic: Use new base64 if present, else keep old (if edit), else default
            let finalImgUrl = 'assets/premium_cuts_1772677675760.png';
            if (fImgBase64.value.trim() !== '') {
                finalImgUrl = fImgBase64.value.trim();
            } else if (isEdit) {
                const existingProd = currentProducts.find(p => p.id === fId.value);
                if (existingProd) finalImgUrl = existingProd.img;
            }

            const newProd = {
                id: isEdit ? fId.value : generateId(),
                name: fName.value.trim(),
                price: parseInt(fPrice.value, 10),
                category: fCat.value,
                desc: fDesc.value.trim(),
                ideal: fIdeal.value.trim(),
                pres: fPres.value.trim(),
                img: finalImgUrl
            };

            fetch('http://localhost:8080/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProd)
            })
            .then(res => res.json())
            .then(data => {
                getProducts();
                resetForm();
                alert(isEdit ? 'Producto actualizado en la BD Access.' : 'Producto añadido a la BD Access.');
            }).catch(e => alert('Error guardando: ' + e));
        });
    }

    // Bind edit/delete to window for inline HTML onclick strings
    window.editProduct = function (id) {
        const prod = currentProducts.find(p => p.id === id);
        if (!prod) return;

        fId.value = prod.id;
        fName.value = prod.name;
        fPrice.value = prod.price;
        fCat.value = prod.category;
        fDesc.value = prod.desc;
        fIdeal.value = prod.ideal;
        fPres.value = prod.pres;

        // Reset file input since we can't set value of type file
        if (fImgFile) fImgFile.value = "";
        fImgBase64.value = "";

        cancelBtn.style.display = 'block';
        saveBtn.textContent = 'Actualizar Producto';

        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.deleteProduct = function (id) {
        if (confirm('¿Estás seguro de que deseas eliminar este producto de Access?')) {
            fetch('http://localhost:8080/api/products/' + id, { method: 'DELETE' })
            .then(() => getProducts())
            .catch(err => alert('Error al eliminar: ' + err));
        }
    };

    function resetForm() {
        form.reset();
        fId.value = '';
        if (fImgFile) fImgFile.value = "";
        fImgBase64.value = "";
        cancelBtn.style.display = 'none';
        saveBtn.textContent = 'Guardar Producto';
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', resetForm);
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Esto restablecerá los 30 productos originales y borrará los que hayas añadido. ¿Continuar?')) {
                currentProducts = [...defaultProducts];
                localStorage.setItem('fuegoCorteProducts', JSON.stringify(currentProducts));
                renderTable();
                resetForm();
                alert('Base de datos restablecida.');
            }
        });
    }

    // =========================================
    // GLOBAL CONTENT MANAGEMENT (TABS & DATA)
    // =========================================

    // Tab Navigation Logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all
            tabBtns.forEach(b => {
                b.classList.remove('active', 'primary-btn');
                b.classList.add('secondary-btn');
            });
            tabContents.forEach(tc => {
                tc.style.display = 'none';
                tc.classList.remove('active');
            });

            // Add active to clicked
            btn.classList.add('active', 'primary-btn');
            btn.classList.remove('secondary-btn');

            const targetId = btn.getAttribute('data-tab');
            const targetContent = document.getElementById(targetId);
            if (targetContent) {
                targetContent.style.display = 'grid'; // because tab-products uses grid
                targetContent.classList.add('active');
            }
        });
    });

    // Default Global Content Structure
    const defaultSiteContent = {
        home: {
            subtitle: "Carnicería Boutique",
            title: "Tradición Argentina en Cada Corte",
            text: "Descubre la excelencia de nuestras carnes premium, seleccionadas para los paladares más exigentes y apasionados por el buen asado.",
            feat1Title: "Cortes Selectos",
            feat1Text: "Calidad de exportación directamente a tu parrilla.",
            feat2Title: "Pastura Natural",
            feat2Text: "Ganado criado en las mejores tierras de la pampa.",
            feat3Title: "Maduración Dry Aged",
            feat3Text: "Terneza y concentración de sabor inigualable.",
            testQuote: '"La calidad de la carne es superior a cualquier otra que haya probado. El asado de tira se deshace en la boca."',
            testAuthor: "- Martín Palermo"
        },
        about: {
            p1: "Nacimos en 2012 de la mano de Don Carlos, un apasionado asador argentino que decidió traer los secretos de la pampa a la ciudad. Comenzamos como un pequeño local de barrio, ofreciendo cortes seleccionados a amigos y vecinos. La calidad de nuestra carne y la atención personalizada pronto nos hicieron conocidos en toda la región.",
            p2: "Nuestra filosofía es simple: respeto por el producto. Trabajamos exclusivamente con ganaderos seleccionados que garantizan un manejo ético y pasturas naturales. Creemos que un buen asado no es solo comida, es un ritual que une familias y crea recuerdos imborrables."
        },
        contact: {
            email: "hola@fuegoycorte.com.ar",
            phone: "+54 11 4444-5555",
            address: "Av. de Mayo 1234, CABA",
            hours: "Lunes a Sábado: 8am - 8pm"
        }
    };

    function getSiteContent() {
        const stored = localStorage.getItem('fuegoCorteContent');
        if (stored) {
            // Merge defaults for new fields in case of old DB
            const parsed = JSON.parse(stored);
            if (!parsed.home.feat1Title) {
                parsed.home = { ...defaultSiteContent.home, ...parsed.home };
            }
            return parsed;
        }

        localStorage.setItem('fuegoCorteContent', JSON.stringify(defaultSiteContent));
        return defaultSiteContent;
    }

    let currentSiteContent = getSiteContent();

    // Populate Forms
    function populateGlobalForms() {
        document.getElementById('gc-homeSubtitle').value = currentSiteContent.home.subtitle;
        document.getElementById('gc-homeTitle').value = currentSiteContent.home.title;
        document.getElementById('gc-homeText').value = currentSiteContent.home.text;

        const f1T = document.getElementById('gc-feat1Title');
        if (f1T) {
            f1T.value = currentSiteContent.home.feat1Title;
            document.getElementById('gc-feat1Text').value = currentSiteContent.home.feat1Text;
            document.getElementById('gc-feat2Title').value = currentSiteContent.home.feat2Title;
            document.getElementById('gc-feat2Text').value = currentSiteContent.home.feat2Text;
            document.getElementById('gc-feat3Title').value = currentSiteContent.home.feat3Title;
            document.getElementById('gc-feat3Text').value = currentSiteContent.home.feat3Text;
            document.getElementById('gc-testQuote').value = currentSiteContent.home.testQuote;
            document.getElementById('gc-testAuthor').value = currentSiteContent.home.testAuthor;
        }

        document.getElementById('gc-aboutP1').value = currentSiteContent.about.p1;
        document.getElementById('gc-aboutP2').value = currentSiteContent.about.p2;

        document.getElementById('gc-contactEmail').value = currentSiteContent.contact.email;
        document.getElementById('gc-contactPhone').value = currentSiteContent.contact.phone;
        document.getElementById('gc-contactAddress').value = currentSiteContent.contact.address;
        document.getElementById('gc-contactHours').value = currentSiteContent.contact.hours;
    }

    populateGlobalForms();

    // Setup Form Submits
    function saveGlobalContent(section, newObj) {
        currentSiteContent[section] = newObj;
        localStorage.setItem('fuegoCorteContent', JSON.stringify(currentSiteContent));
        alert('Cambios guardados con éxito. Se reflejarán directamente en el sitio.');
    }

    const homeForm = document.getElementById('homeForm');
    if (homeForm) {
        homeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const bgBase64 = document.getElementById('gc-homeBgBase64').value;
            saveGlobalContent('home', {
                ...currentSiteContent.home,
                subtitle: document.getElementById('gc-homeSubtitle').value.trim(),
                title: document.getElementById('gc-homeTitle').value.trim(),
                text: document.getElementById('gc-homeText').value.trim(),
                bgImg: bgBase64 || currentSiteContent.home.bgImg || 'assets/hero_grill_bg_1772677662424.png',
                feat1Title: document.getElementById('gc-feat1Title').value.trim(),
                feat1Text: document.getElementById('gc-feat1Text').value.trim(),
                feat2Title: document.getElementById('gc-feat2Title').value.trim(),
                feat2Text: document.getElementById('gc-feat2Text').value.trim(),
                feat3Title: document.getElementById('gc-feat3Title').value.trim(),
                feat3Text: document.getElementById('gc-feat3Text').value.trim(),
                testQuote: document.getElementById('gc-testQuote').value.trim(),
                testAuthor: document.getElementById('gc-testAuthor').value.trim()
            });
            document.getElementById('gc-homeBgFile').value = '';
            document.getElementById('gc-homeBgBase64').value = '';
        });
    }

    const aboutForm = document.getElementById('aboutForm');
    if (aboutForm) {
        aboutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const aboutImgBase64 = document.getElementById('gc-aboutImgBase64').value;
            saveGlobalContent('about', {
                ...currentSiteContent.about,
                p1: document.getElementById('gc-aboutP1').value.trim(),
                p2: document.getElementById('gc-aboutP2').value.trim(),
                img: aboutImgBase64 || currentSiteContent.about.img || 'assets/cold_meats_1772677706009.png'
            });
            document.getElementById('gc-aboutImgFile').value = '';
            document.getElementById('gc-aboutImgBase64').value = '';
        });
    }

    const contactFormAdmin = document.getElementById('contactFormAdmin');
    if (contactFormAdmin) {
        contactFormAdmin.addEventListener('submit', (e) => {
            e.preventDefault();
            saveGlobalContent('contact', {
                ...currentSiteContent.contact,
                email: document.getElementById('gc-contactEmail').value.trim(),
                phone: document.getElementById('gc-contactPhone').value.trim(),
                address: document.getElementById('gc-contactAddress').value.trim(),
                hours: document.getElementById('gc-contactHours').value.trim()
            });
        });
    }

    // =========================================
    // APPEARANCE / THEME
    // =========================================
    const defaultTheme = {
        colorRed: '#8b0000',
        colorWood: '#d4af37',
        colorDarkBg: '#050505',
        colorBlack: '#000000',
        colorTextLight: '#f8f9fa',
        colorTextMuted: '#aaaaaa'
    };

    function getTheme() {
        const stored = localStorage.getItem('fuegoCorteTheme');
        return stored ? JSON.parse(stored) : defaultTheme;
    }

    let currentTheme = getTheme();

    function populateAppearanceForm() {
        if (!document.getElementById('gc-colorRed')) return;
        document.getElementById('gc-colorRed').value = currentTheme.colorRed;
        document.getElementById('gc-colorWood').value = currentTheme.colorWood;
        document.getElementById('gc-colorDarkBg').value = currentTheme.colorDarkBg;
        document.getElementById('gc-colorBlack').value = currentTheme.colorBlack;
        document.getElementById('gc-colorTextLight').value = currentTheme.colorTextLight;
        document.getElementById('gc-colorTextMuted').value = currentTheme.colorTextMuted;
    }
    populateAppearanceForm();

    const appearanceForm = document.getElementById('appearanceForm');
    if (appearanceForm) {
        appearanceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            currentTheme = {
                colorRed: document.getElementById('gc-colorRed').value,
                colorWood: document.getElementById('gc-colorWood').value,
                colorDarkBg: document.getElementById('gc-colorDarkBg').value,
                colorBlack: document.getElementById('gc-colorBlack').value,
                colorTextLight: document.getElementById('gc-colorTextLight').value,
                colorTextMuted: document.getElementById('gc-colorTextMuted').value
            };
            localStorage.setItem('fuegoCorteTheme', JSON.stringify(currentTheme));
            alert('Tema guardado con éxito. Visita el sitio público para ver los cambios.');
        });
    }

    const resetColorsBtn = document.getElementById('resetColorsBtn');
    if (resetColorsBtn) {
        resetColorsBtn.addEventListener('click', () => {
            if (confirm('¿Volver a los colores originales?')) {
                currentTheme = { ...defaultTheme };
                localStorage.setItem('fuegoCorteTheme', JSON.stringify(currentTheme));
                populateAppearanceForm();
                alert('Colores restablecidos.');
            }
        });
    }


    // =========================================
    // NEW DB ENTITIES (Clients, Suppliers, Sales)
    // =========================================
    const API_URL = 'http://localhost:8080/api';

    // -- CLIENTS --
    let clientsDB = [];
    async function loadClients() {
        const tBody = document.getElementById('clientsTableBody');
        if (!tBody) return;
        try {
            const res = await fetch(`${API_URL}/clients`);
            clientsDB = await res.json();
            tBody.innerHTML = '';
            clientsDB.forEach(c => {
                tBody.innerHTML += `
                <tr>
                    <td>${c.nombre}</td>
                    <td>${c.telefono}</td>
                    <td>${c.email || ''}</td>
                    <td>
                        <button class="icon-btn edit" onclick="editClient(${c.id_cliente})" title="Editar">✏️</button>
                        <button class="icon-btn delete" onclick="deleteClient(${c.id_cliente})" title="Eliminar">🗑️</button>
                    </td>
                </tr>`;
            });
        } catch(e) { console.error('Error clients:', e); }
    }
    
    const clientForm = document.getElementById('clientForm');
    if (clientForm) {
        clientForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                id_cliente: document.getElementById('clientId').value,
                nombre: document.getElementById('clientName').value,
                telefono: document.getElementById('clientPhone').value,
                email: document.getElementById('clientEmail').value
            };
            await fetch(`${API_URL}/clients`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            clientForm.reset();
            document.getElementById('clientId').value = '';
            loadClients();
        });
    }

    window.editClient = function(id) {
        const c = clientsDB.find(x => x.id_cliente === id);
        if(!c) return;
        document.getElementById('clientId').value = c.id_cliente;
        document.getElementById('clientName').value = c.nombre;
        document.getElementById('clientPhone').value = c.telefono;
        document.getElementById('clientEmail').value = c.email || '';
    };

    window.deleteClient = async function(id) {
        if(confirm('¿Eliminar cliente?')) {
            await fetch(`${API_URL}/clients/${id}`, {method: 'DELETE'});
            loadClients();
        }
    };

    // -- SUPPLIERS --
    let suppliersDB = [];
    async function loadSuppliers() {
        const tBody = document.getElementById('suppliersTableBody');
        if (!tBody) return;
        try {
            const res = await fetch(`${API_URL}/suppliers`);
            suppliersDB = await res.json();
            tBody.innerHTML = '';
            suppliersDB.forEach(s => {
                tBody.innerHTML += `
                <tr>
                    <td>${s.nombre}</td>
                    <td>${s.telefono}</td>
                    <td>${s.direccion || ''}</td>
                    <td>
                        <button class="icon-btn edit" onclick="editSupp(${s.id_proveedor})" title="Editar">✏️</button>
                        <button class="icon-btn delete" onclick="deleteSupp(${s.id_proveedor})" title="Eliminar">🗑️</button>
                    </td>
                </tr>`;
            });
        } catch(e) { console.error('Error suppliers:', e); }
    }

    const suppForm = document.getElementById('supplierForm');
    if (suppForm) {
        suppForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                id_proveedor: document.getElementById('supplierId').value,
                nombre: document.getElementById('suppName').value,
                telefono: document.getElementById('suppPhone').value,
                email: document.getElementById('suppEmail').value,
                direccion: document.getElementById('suppDir').value
            };
            await fetch(`${API_URL}/suppliers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            suppForm.reset();
            document.getElementById('supplierId').value = '';
            loadSuppliers();
        });
    }

    window.editSupp = function(id) {
        const s = suppliersDB.find(x => x.id_proveedor === id);
        if(!s) return;
        document.getElementById('supplierId').value = s.id_proveedor;
        document.getElementById('suppName').value = s.nombre;
        document.getElementById('suppPhone').value = s.telefono;
        document.getElementById('suppEmail').value = s.email || '';
        document.getElementById('suppDir').value = s.direccion || '';
    };

    window.deleteSupp = async function(id) {
        if(confirm('¿Eliminar proveedor?')) {
            await fetch(`${API_URL}/suppliers/${id}`, {method: 'DELETE'});
            loadSuppliers();
        }
    };

    // -- SALES --
    async function loadSales() {
        const tBody = document.getElementById('salesTableBody');
        if (!tBody) return;
        try {
            const res = await fetch(`${API_URL}/sales`);
            const salesDB = await res.json();
            tBody.innerHTML = '';
            
            salesDB.forEach(s => {
                let price = s.precio_unitario ? parseFloat(s.precio_unitario) : 0;
                let subtotal = s.subtotal ? parseFloat(s.subtotal) : 0;
                let total_trans = s.total_transaccion ? parseFloat(s.total_transaccion) : 0;
                
                tBody.innerHTML += `
                <tr>
                    <td>#${s.id_venta}</td>
                    <td>${s.fecha}</td>
                    <td><b>${s.nombre_producto}</b></td>
                    <td>${s.cantidad}</td>
                    <td>$${price.toLocaleString('es-CO')}</td>
                    <td>$${subtotal.toLocaleString('es-CO')}</td>
                    <td style="background-color:rgba(0,0,0,0.1); font-weight:bold;">$${total_trans.toLocaleString('es-CO')}</td>
                </tr>`;
            });
        } catch(e) { console.error('Error sales:', e); }
    }

    // Load extra data on boot
    loadClients();
    loadSuppliers();
    loadSales();


    // -- PURCHASES (INGRESOS) --
    let purchasesDB = [];
    async function loadPurchases() {
        const tBody = document.getElementById('purchasesTableBody');
        if (!tBody) return;
        try {
            const res = await fetch(`${API_URL}/purchases`);
            purchasesDB = await res.json();
            tBody.innerHTML = '';
            purchasesDB.forEach(p => {
                tBody.innerHTML += `
                <tr>
                    <td>#${p.id_ingreso}</td>
                    <td>${p.fecha}</td>
                    <td><b>${p.cantidad}x</b> ${p.nombre_producto || 'Desconocido'}</td>
                    <td>${p.nombre_proveedor || '-'}</td>
                    <td>$${p.costo_total.toLocaleString('es-CO')}</td>
                </tr>`;
            });
        } catch(e) { console.error('Error purchases:', e); }
    }
    
    // Populate dropdowns for the Purchase form
    async function populatePurchaseSelects() {
        const prodSelect = document.getElementById('purchProduct');
        const suppSelect = document.getElementById('purchSupplier');
        if (!prodSelect || !suppSelect) return;
        
        // Products
        try {
            const resP = await fetch(`${API_URL}/products`);
            const prods = await resP.json();
            let pHTML = '<option value="">Seleccione Producto...</option>';
            prods.forEach(p => {
                pHTML += `<option value="${p.id}">${p.name} ($${p.price})</option>`;
            });
            prodSelect.innerHTML = pHTML;
        } catch(e){}
        
        // Suppliers
        try {
            const resS = await fetch(`${API_URL}/suppliers`);
            const supps = await resS.json();
            let sHTML = '<option value="">Ninguno / Particular</option>';
            supps.forEach(s => {
                sHTML += `<option value="${s.id_proveedor}">${s.nombre}</option>`;
            });
            suppSelect.innerHTML = sHTML;
        } catch(e){}
    }
    
    const purchForm = document.getElementById('purchaseForm');
    if (purchForm) {
        purchForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                id_producto: document.getElementById('purchProduct').value,
                id_proveedor: document.getElementById('purchSupplier').value,
                cantidad: document.getElementById('purchQty').value,
                costo_total: document.getElementById('purchCost').value
            };
            
            const btn = document.getElementById('savePurchBtn');
            btn.disabled = true;
            btn.textContent = "Procesando...";
            
            try {
                await fetch(`${API_URL}/purchases`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                
                purchForm.reset();
                loadPurchases();
                alert("Ingreso registrado. ¡Inventario actualizado correctamente!");
                
                // Refresh products table in the background if looking at it
                if(typeof getProducts === 'function') getProducts();
                
            } catch(e) {
                alert("Error al guardar el ingreso.");
            } finally {
                btn.disabled = false;
                btn.textContent = "Guardar Ingreso a Bodega";
            }
        });
    }

    // Call loaders
    loadPurchases();
    populatePurchaseSelects();

});

// --- ANALYTICS CODE ---
let salesChartInstance = null;
let topProductsChartInstance = null;

async function fetchAndRenderAnalytics() {
    try {
        const res = await fetch(`${API_URL}/analytics`);
        const data = await res.json();
        
        if (data.error) throw new Error(data.error);
        
        // Render Sales Line Chart
        const ctxSales = document.getElementById('salesChart').getContext('2d');
        if (salesChartInstance) salesChartInstance.destroy();
        
        salesChartInstance = new Chart(ctxSales, {
            type: 'line',
            data: {
                labels: data.ventas_dias,
                datasets: [{
                    label: 'Ingresos Diarios (COP)',
                    data: data.ventas_totales,
                    borderColor: '#8B0000',
                    backgroundColor: 'rgba(139, 0, 0, 0.2)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { labels: { color: '#f5f5dc' } }
                },
                scales: {
                    x: { ticks: { color: '#aaa' }, grid: { color: '#333' } },
                    y: { ticks: { color: '#aaa' }, grid: { color: '#333' } }
                }
            }
        });
        
        // Render Top Products Bar Chart (Horizontal)
        const ctxTop = document.getElementById('topProductsChart').getContext('2d');
        if (topProductsChartInstance) topProductsChartInstance.destroy();
        
        topProductsChartInstance = new Chart(ctxTop, {
            type: 'bar',
            data: {
                labels: data.top_nombres,
                datasets: [{
                    label: 'Unidades Vendidas',
                    data: data.top_cantidades,
                    backgroundColor: '#d4a373',
                    borderColor: '#d4a373',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y', // horizontal bar chart
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { ticks: { color: '#aaa' }, grid: { color: '#333' } },
                    y: { ticks: { color: '#aaa' }, grid: { display: false } }
                }
            }
        });
        
    } catch(err) {
        console.error("Error loading analytics:", err);
    }
}
