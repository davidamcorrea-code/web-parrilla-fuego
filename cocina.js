const API_URL = 'http://localhost:8080/api';

document.addEventListener('DOMContentLoaded', () => {
    setInterval(updateClock, 1000);
    fetchComandas();
    setInterval(fetchComandas, 5000); // Poll every 5 seconds
});

function updateClock() {
    document.getElementById('clock').innerText = new Date().toLocaleTimeString();
}

async function fetchComandas() {
    try {
        const res = await fetch(`${API_URL}/comandas`);
        let comandasDb = await res.json();
        
        // Only show comandas that have items and are not 'listo'
        comandasDb = comandasDb.filter(c => c.estado !== 'listo' && c.items.length > 0);
        
        renderTickets(comandasDb);
    } catch(e) { console.error('KDS error:', e); }
}

function renderTickets(comandas) {
    const grid = document.getElementById('kdsGrid');
    if(!grid) return;
    
    // Si no hay orders, keep existing to avoid flashing or clear if truly empty
    if(comandas.length === 0) {
        grid.innerHTML = '<h3 style="color:#555; text-align:center; width:100%; margin-top:50px;">No hay pedidos en cola.</h3>';
        return;
    }
    
    let html = '';
    comandas.forEach(c => {
        let itemsHtml = '';
        
        c.items.forEach(item => {
             itemsHtml += `
             <div class="ticket-item">
                 <div>
                    <span class="ticket-item-silla">S${item.silla}</span>
                    <b>${item.cantidad}x</b> ${item.nombre_producto}
                 </div>
             </div>`;
        });
        
        let timePassed = Math.floor((new Date() - new Date(c.fecha)) / 60000);
        let timeColor = timePassed > 15 ? 'red' : '#888';
        
        html += `
        <div class="ticket">
            <div class="ticket-header">
                <h2>MESA ${c.mesa}</h2>
                <p>Orden #${c.id_comanda} • <span style="color:${timeColor}; font-weight:bold;">Hace ${timePassed} min</span></p>
                <div style="color:orange; margin-top:5px; font-weight:bold; text-transform:uppercase;">${c.estado}</div>
            </div>
            <div class="ticket-body">
                ${itemsHtml}
            </div>
            <div class="ticket-footer">
                <button class="btn-ready" onclick="markReady(${c.id_comanda})">MARCAR LISTO</button>
            </div>
        </div>
        `;
    });
    
    grid.innerHTML = html;
}

window.markReady = async function(id_comanda) {
    if(!confirm('¿Seguro que esta orden está lista para servir?')) return;
    try {
        await fetch(`${API_URL}/comandas/${id_comanda}/status`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({estado: 'listo'})
        });
        fetchComandas(); // fast refresh
    } catch(e) {
        alert('Error marcando orden: ' + e);
    }
}
