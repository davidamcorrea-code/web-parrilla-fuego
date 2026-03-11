const API_URL = 'http://localhost:8080/api';

let activeMesa = null;
let activeSilla = 1;
let currentProducts = []; // The catalog from DB
let comandasDb = []; // Server state of comandas
let mesaCart = []; // Local un-sent items for the active mesa

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await fetchProducts();
    await fetchComandas();
    renderTables();
    setInterval(fetchComandas, 5000); // refresh every 5s
});

// Fetch Data
async function fetchProducts() {
    try {
        const res = await fetch(`${API_URL}/products`);
        currentProducts = await res.json();
    } catch(e) { console.error('Products err:', e); }
}

async function fetchComandas() {
    try {
        const res = await fetch(`${API_URL}/comandas`);
        comandasDb = await res.json();
        // If an active table is open, refresh it
        renderTables();
        if(activeMesa !== null) {
            renderOrder();
        }
    } catch(e) { console.error('Comandas err:', e); }
}

// Render 10 Tables
function renderTables() {
    const grid = document.getElementById('tablesGrid');
    if(!grid) return;
    grid.innerHTML = '';
    
    for(let i=1; i<=10; i++) {
        // checks DB to see if mesa is occupied
        let comanda = comandasDb.find(c => c.mesa === i);
        let btnClass = 'table-btn';
        if (comanda) btnClass += ' ocupada';
        if (activeMesa === i) btnClass += ' active';
        
        let label = comanda ? `Mesa ${i}<br><span style="font-size:0.8rem;color:#ccc;">-$${comanda.total.toLocaleString('es-CO')}</span>` : `Mesa ${i}`;
        
        grid.innerHTML += `<button class="${btnClass}" onclick="selectMesa(${i})">${label}</button>`;
    }
}

// Select Mesa
window.selectMesa = function(num) {
    activeMesa = num;
    activeSilla = 1; // default
    mesaCart = []; // Clear local unsent cart
    
    document.getElementById('orderSection').style.display = 'flex';
    document.getElementById('orderTitle').innerText = `Mesa ${num}`;
    
    let comanda = comandasDb.find(c => c.mesa === num);
    if(comanda) {
        document.getElementById('orderStatus').innerText = comanda.estado.toUpperCase();
        document.getElementById('orderStatus').style.color = '#d4a373';
        document.getElementById('btnChargeOrder').style.display = 'block';
    } else {
        document.getElementById('orderStatus').innerText = 'LIBRE';
        document.getElementById('orderStatus').style.color = '#aaa';
        document.getElementById('btnChargeOrder').style.display = 'none';
    }
    
    // Render Sillas (6 per request)
    renderSillas();
    renderProducts();
    renderOrder();
    renderTables(); // to update active color
}

// Render 6 Sillas
window.selectSilla = function(num) {
    activeSilla = num;
    renderSillas();
}

function renderSillas() {
    const grid = document.getElementById('sillasGrid');
    grid.innerHTML = '';
    for(let i=1; i<=6; i++) {
        let cls = (activeSilla === i) ? 'silla-btn active' : 'silla-btn';
        grid.innerHTML += `<button class="${cls}" onclick="selectSilla(${i})">Silla ${i}</button>`;
    }
}

// Render Products Grid
function renderProducts() {
    const grid = document.getElementById('prodGrid');
    grid.innerHTML = '';
    currentProducts.forEach(p => {
        grid.innerHTML += `<button class="prod-btn" onclick="addToLocalCart(${p.id}, '${p.name}', ${p.price})">
            ${p.name}<br><small>$${p.price.toLocaleString('es-CO')}</small>
        </button>`;
    });
}

// Add specifically to the selected chair (Local Cart, not sent to DB yet)
window.addToLocalCart = function(id_producto, name, price) {
    let existing = mesaCart.find(i => i.id_producto === id_producto && i.silla === activeSilla);
    if(existing) {
        existing.qty++;
    } else {
        mesaCart.push({
            id_producto,
            name,
            price,
            qty: 1,
            silla: activeSilla
        });
    }
    renderOrder();
}

window.removeLocalCart = function(index) {
    mesaCart.splice(index, 1);
    renderOrder();
}

// Render Ordered Items (Combining DB Items + Local Cart Items)
function renderOrder() {
    const list = document.getElementById('orderItemsList');
    list.innerHTML = '';
    let total = 0;
    
    // 1. Render DB Items for this mesa
    let comanda = comandasDb.find(c => c.mesa === activeMesa);
    if(comanda && comanda.items) {
        comanda.items.forEach(item => {
            let rowTotal = item.cantidad * item.precio_unitario;
            total += rowTotal;
            let statusBadge = item.estado_plato === 'listo' ? '<span style="color:lawngreen;font-size:0.8rem;">[LISTO]</span>' : '';
            
            list.innerHTML += `
            <div class="order-item" style="border-left:3px solid #d4a373;">
                <div>
                    <span class="order-item-silla">Silla ${item.silla}</span>
                    <span>${item.cantidad}x ${item.nombre_producto} ${statusBadge}</span>
                </div>
                <div>$${rowTotal.toLocaleString('es-CO')}</div>
            </div>`;
        });
    }
    
    // 2. Render Unsent Local Items
    mesaCart.forEach((item, index) => {
        let rowTotal = item.qty * item.price;
        total += rowTotal;
        list.innerHTML += `
        <div class="order-item" style="border-left:3px solid #8B0000;">
            <div>
                <span class="order-item-silla" style="background:#8B0000;">Silla ${item.silla}</span>
                <span>${item.qty}x ${item.name} <small style="color:orange;">(Sin enviar)</small></span>
            </div>
            <div style="display:flex; gap:10px; align-items:center;">
                $${rowTotal.toLocaleString('es-CO')}
                <button class="item-delete" onclick="removeLocalCart(${index})">X</button>
            </div>
        </div>`;
    });
    
    document.getElementById('cartTotal').innerText = `$${total.toLocaleString('es-CO')}`;
}

// Enviar a Cocina (POST to DB)
window.enviarComanda = async function() {
    if(mesaCart.length === 0) { alert('No hay items nuevos para enviar.'); return; }
    
    const btn = document.getElementById('btnSendOrder');
    btn.disabled = true;
    btn.innerText = 'Enviando...';
    
    try {
        let payload = {
            mesa: activeMesa,
            items: mesaCart.map(i => ({
                silla: i.silla,
                id_producto: i.id_producto,
                qty: i.qty,
                price: i.price
            }))
        };
        
        await fetch(`${API_URL}/comandas`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        });
        
        // Success
        mesaCart = [];
        await fetchComandas(); // reload from DB
    } catch(e) {
        alert('Error al enviar la comanda: ' + e);
        console.error(e);
    } finally {
        btn.disabled = false;
        btn.innerText = 'Enviar a Cocina';
    }
}

// Cobrar Mesa
window.cobrarMesa = async function() {
    if(mesaCart.length > 0) {
        alert("Envíe los productos sin guardar a la cocina primero, o elimínelos.");
        return;
    }
    
    let comanda = comandasDb.find(c => c.mesa === activeMesa);
    if(!comanda) return;
    
    if(!confirm(`¿Desea cobrar la Mesa ${activeMesa} por un total de $${comanda.total.toLocaleString('es-CO')} e ingresarlo a las ventas del día?`)) return;
    
    const btn = document.getElementById('btnChargeOrder');
    btn.disabled = true;
    btn.innerText = 'Cobrando...';
    
    try {
        const res = await fetch(`${API_URL}/comandas/${comanda.id_comanda}/cobrar`, { method: 'POST' });
        const data = await res.json();
        
        if(res.ok && data.success) {
            alert('¡Mesa cobrada exitosamente! Venta guardada y stock descontado.');
            activeMesa = null;
            document.getElementById('orderSection').style.display = 'none';
            await fetchComandas();
        } else {
            alert('Error: ' + data.error);
        }
    } catch(e) {
        alert('Error al enviar pago: ' + e);
    } finally {
        btn.disabled = false;
        btn.innerText = 'Cobrar Mesa';
    }
}
