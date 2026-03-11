from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

db_path = r'c:\Users\david\.gemini\antigravity\brain\452a716e-751a-410f-ad17-9576b92fa92d\WEB PARRILLA\database.db'

def get_db_connection():
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

# --- PRODUCTS ---
@app.route('/api/products', methods=['GET'])
def get_products():
    try:
        conn = get_db_connection()
        products = conn.execute('SELECT id_producto, nombre_producto, precio_venta, categoria_web, desc_producto, ideal, pres, img, stock FROM Productos').fetchall()
        result = []
        for row in products:
            result.append({
                'id': str(row['id_producto']),
                'name': row['nombre_producto'] or '',
                'price': float(row['precio_venta']) if row['precio_venta'] is not None else 0,
                'category': row['categoria_web'] or 'cortes',
                'desc': row['desc_producto'] or '',
                'ideal': row['ideal'] or '',
                'pres': row['pres'] or '',
                'img': row['img'] or 'assets/premium_cuts_1772677675760.png',
                'stock': int(row['stock']) if row['stock'] is not None else 0
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/products', methods=['POST'])
def save_product():
    try:
        data = request.json
        conn = get_db_connection()
        cursor = conn.cursor()
        product_id_str = str(data.get('id', ''))
        is_new = not product_id_str.isnumeric()
        name = data.get('name', '')
        price = data.get('price', 0)
        category = data.get('category', 'cortes')
        desc = data.get('desc', '')
        ideal = data.get('ideal', '')
        pres = data.get('pres', '')
        img = data.get('img', 'assets/premium_cuts_1772677675760.png')
        stock = data.get('stock', 10)

        if is_new:
            cursor.execute('INSERT INTO Productos (nombre_producto, precio_venta, categoria_web, desc_producto, ideal, pres, img, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', (name, price, category, desc, ideal, pres, img, stock))
            new_id = cursor.lastrowid
            data['id'] = str(new_id)
        else:
            cursor.execute('UPDATE Productos SET nombre_producto=?, precio_venta=?, categoria_web=?, desc_producto=?, ideal=?, pres=?, img=?, stock=? WHERE id_producto=?', (name, price, category, desc, ideal, pres, img, stock, int(product_id_str)))
        conn.commit()
        return jsonify({'success': True, 'product': data})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

@app.route('/api/products/<int:prod_id>', methods=['DELETE'])
def delete_product(prod_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('DELETE FROM Productos WHERE id_producto=?', (prod_id,))
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# --- CLIENTS ---
@app.route('/api/clients', methods=['GET'])
def get_clients():
    try:
        conn = get_db_connection()
        clients = conn.execute('SELECT * FROM Clientes').fetchall()
        return jsonify([dict(ix) for ix in clients])
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/clients', methods=['POST'])
def save_client():
    try:
        data = request.json
        conn = get_db_connection()
        cursor = conn.cursor()
        cid_str = str(data.get('id_cliente', ''))
        is_new = not cid_str.isnumeric()
        name = data.get('nombre', '')
        phone = data.get('telefono', '')
        email = data.get('email', '')

        if is_new:
            cursor.execute('INSERT INTO Clientes (nombre, telefono, email) VALUES (?, ?, ?)', (name, phone, email))
        else:
            cursor.execute('UPDATE Clientes SET nombre=?, telefono=?, email=? WHERE id_cliente=?', (name, phone, email, int(cid_str)))
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/clients/<int:cid>', methods=['DELETE'])
def delete_client(cid):
    try:
        conn = get_db_connection()
        conn.execute('DELETE FROM Clientes WHERE id_cliente=?', (cid,))
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

# --- SUPPLIERS ---
@app.route('/api/suppliers', methods=['GET'])
def get_supps():
    try:
        conn = get_db_connection()
        supps = conn.execute('SELECT * FROM Proveedores').fetchall()
        return jsonify([dict(ix) for ix in supps])
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/suppliers', methods=['POST'])
def save_supp():
    try:
        data = request.json
        conn = get_db_connection()
        cursor = conn.cursor()
        sid_str = str(data.get('id_proveedor', ''))
        name = data.get('nombre', '')
        phone = data.get('telefono', '')
        email = data.get('email', '')
        dir = data.get('direccion', '')

        if not sid_str.isnumeric():
            cursor.execute('INSERT INTO Proveedores (nombre, telefono, email, direccion) VALUES (?, ?, ?, ?)', (name, phone, email, dir))
        else:
            cursor.execute('UPDATE Proveedores SET nombre=?, telefono=?, email=?, direccion=? WHERE id_proveedor=?', (name, phone, email, dir, int(sid_str)))
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/suppliers/<int:sid>', methods=['DELETE'])
def delete_supp(sid):
    try:
        conn = get_db_connection()
        conn.execute('DELETE FROM Proveedores WHERE id_proveedor=?', (sid,))
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

# --- SALES / ORDERS ---
@app.route('/api/sales', methods=['GET'])
def get_sales():
    try:
        conn = get_db_connection()
        
        # We need: product name, sale date, unit price, total (subtotal)
        # However, older data from Access didn't have Detalle_Ventas, only Ventas.
        # We will do a query that fetches both and merges logically or just relies on the new structure.
        
        query = '''
            SELECT 
                v.id_venta,
                v.fecha,
                v.total as total_transaccion,
                dv.cantidad,
                p.nombre_producto,
                dv.precio_unitario,
                dv.subtotal
            FROM Ventas v
            LEFT JOIN Detalle_Ventas dv ON v.id_venta = dv.id_venta
            LEFT JOIN Productos p ON dv.id_producto = p.id_producto
            ORDER BY v.id_venta DESC, dv.id_detalle DESC
        '''
        
        sales_data = conn.execute(query).fetchall()
        
        result = []
        for row in sales_data:
            r = dict(row)
            # If subtotal is null (old access data), we use the total transaction and label it 'Venta Antigua'
            if r['subtotal'] is None:
               r['nombre_producto'] = "Venta General (Sin Detalle)"
               r['precio_unitario'] = r['total_transaccion']
               r['subtotal'] = r['total_transaccion']
               r['cantidad'] = 1
               
            if not r['nombre_producto']:
               r['nombre_producto'] = "Producto Borrado/Desconocido"
               
            result.append(r)
            
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/order', methods=['POST'])
def place_order():
    try:
        order_data = request.json
        items = order_data.get('items', [])
        
        if not items:
            return jsonify({'error': 'Cart is empty'}), 400
            
        conn = get_db_connection()
        cursor = conn.cursor()
        
        total = 0
        # First calculate total and insert the Venta
        for item in items:
            total += item['qty'] * item['price']
            
        cursor.execute("INSERT INTO Ventas (fecha, total) VALUES (datetime('now', 'localtime'), ?)", (total,))
        new_venta_id = cursor.lastrowid
        
        # Now process items: deduct stock and add to Detalle_Ventas
        for item in items:
            prod_id = int(item['id'])
            qty = int(item['qty'])
            price = float(item['price'])
            subtotal = qty * price
            
            cursor.execute('UPDATE Productos SET stock = stock - ? WHERE id_producto = ?', (qty, prod_id))
            cursor.execute(
                "INSERT INTO Detalle_Ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)",
                (new_venta_id, prod_id, qty, price, subtotal)
            )
            
        conn.commit()
        return jsonify({'success': True, 'message': 'Order processed', 'venta_id': new_venta_id})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()



# --- PURCHASES (INGRESOS) ---
@app.route('/api/purchases', methods=['GET'])
def get_purchases():
    try:
        conn = get_db_connection()
        
        query = '''
            SELECT i.id_ingreso, i.fecha, i.cantidad, i.costo_total, 
                   p.nombre_producto, pr.nombre as nombre_proveedor
            FROM Ingresos i
            LEFT JOIN Productos p ON i.id_producto = p.id_producto
            LEFT JOIN Proveedores pr ON i.id_proveedor = pr.id_proveedor
            ORDER BY i.id_ingreso DESC
        '''
        purchases = conn.execute(query).fetchall()
        return jsonify([dict(ix) for ix in purchases])
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/purchases', methods=['POST'])
def save_purchase():
    try:
        data = request.json
        conn = get_db_connection()
        cursor = conn.cursor()
        
        id_prod = int(data.get('id_producto'))
        qty = int(data.get('cantidad'))
        id_prov = data.get('id_proveedor')
        id_prov = int(id_prov) if id_prov else None
        cost = float(data.get('costo_total', 0))
        
        # 1. Register the purchase
        cursor.execute(
            "INSERT INTO Ingresos (fecha, id_producto, cantidad, id_proveedor, costo_total) VALUES (datetime('now', 'localtime'), ?, ?, ?, ?)",
            (id_prod, qty, id_prov, cost)
        )
        
        # 2. Add to Stock
        cursor.execute('UPDATE Productos SET stock = stock + ? WHERE id_producto = ?', (qty, id_prod))
        
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()



# --- COMANDAS / MESEROS / COCINA ---
@app.route('/api/comandas', methods=['GET'])
def get_comandas():
    # Fetch all active comandas (not pagado)
    try:
        conn = get_db_connection()
        query = '''
            SELECT c.id_comanda, c.mesa, c.fecha, c.estado, c.total,
                   dc.id_detalle, dc.silla, dc.cantidad, dc.precio_unitario, dc.estado_plato,
                   p.id_producto, p.nombre_producto
            FROM Comandas c
            LEFT JOIN Detalle_Comandas dc ON c.id_comanda = dc.id_comanda
            LEFT JOIN Productos p ON dc.id_producto = p.id_producto
            WHERE c.estado != 'pagado'
            ORDER BY c.fecha ASC
        '''
        rows = conn.execute(query).fetchall()
        
        # Group by comanda
        comandas_map = {}
        for r in rows:
            c_id = r['id_comanda']
            if c_id not in comandas_map:
                comandas_map[c_id] = {
                    'id_comanda': c_id,
                    'mesa': r['mesa'],
                    'fecha': r['fecha'],
                    'estado': r['estado'],
                    'total': r['total'],
                    'items': []
                }
            
            if r['id_detalle']:
                comandas_map[c_id]['items'].append({
                    'id_detalle': r['id_detalle'],
                    'silla': r['silla'],
                    'id_producto': r['id_producto'],
                    'cantidad': r['cantidad'],
                    'precio_unitario': r['precio_unitario'],
                    'estado_plato': r['estado_plato'],
                    'nombre_producto': r['nombre_producto']
                })
                
        return jsonify(list(comandas_map.values()))
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()
        
@app.route('/api/comandas', methods=['POST'])
def save_comanda():
    # Recieves: { mesa: 2, items: [{silla: 1, id_producto: 5, qty: 1, price: 15000}, ...] }
    try:
        data = request.json
        mesa = data.get('mesa')
        items = data.get('items', [])
        
        if not items:
            return jsonify({'error': 'No hay items'}), 400
            
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if table already has an active comanda
        existing = cursor.execute("SELECT id_comanda FROM Comandas WHERE mesa = ? AND estado != 'pagado'", (mesa,)).fetchone()
        
        if existing:
            id_comanda = existing['id_comanda']
        else:
            cursor.execute("INSERT INTO Comandas (mesa, total) VALUES (?, 0)", (mesa,))
            id_comanda = cursor.lastrowid
            
        # Add the new items and update total sum
        total_increment = 0
        for item in items:
            silla = int(item['silla'])
            prod_id = int(item['id_producto'])
            qty = int(item['qty'])
            price = float(item['price'])
            total_increment += (qty * price)
            
            cursor.execute('''
                INSERT INTO Detalle_Comandas (id_comanda, silla, id_producto, cantidad, precio_unitario)
                VALUES (?, ?, ?, ?, ?)
            ''', (id_comanda, silla, prod_id, qty, price))
            
        # Update Comanda Total
        cursor.execute("UPDATE Comandas SET total = total + ? WHERE id_comanda = ?", (total_increment, id_comanda))
        conn.commit()
        return jsonify({'success': True, 'id_comanda': id_comanda})
    except Exception as e:
         return jsonify({'error': str(e)}), 500
    finally:
         if 'conn' in locals(): conn.close()

@app.route('/api/comandas/<int:id>/status', methods=['PUT'])
def update_comanda_status(id):
    # Changes status of the whole comanda: pendiente -> preparando -> listo -> servido
    try:
        new_status = request.json.get('estado')
        conn = get_db_connection()
        conn.execute("UPDATE Comandas SET estado = ? WHERE id_comanda = ?", (new_status, id))
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()

@app.route('/api/comandas/<int:id>/cobrar', methods=['POST'])
def cobrar_comanda(id):
    # 1. Gets Comanda Details
    # 2. Subtracts from Stock
    # 3. Creates Ventas and Detalle_Ventas
    # 4. Marks Comanda as 'pagado'
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        comanda = cursor.execute("SELECT * FROM Comandas WHERE id_comanda = ?", (id,)).fetchone()
        if not comanda or comanda['estado'] == 'pagado':
            return jsonify({'error': 'Comanda no encontrada o ya pagada'}), 400
            
        items = cursor.execute("SELECT * FROM Detalle_Comandas WHERE id_comanda = ?", (id,)).fetchall()
        
        # Insert Venta
        cursor.execute("INSERT INTO Ventas (fecha, total) VALUES (?, ?)", (comanda['fecha'], comanda['total']))
        venta_id = cursor.lastrowid
        
        # Deduct Stock and Write Details
        for item in items:
            qty = item['cantidad']
            prod_id = item['id_producto']
            price = item['precio_unitario']
            
            cursor.execute("UPDATE Productos SET stock = stock - ? WHERE id_producto = ?", (qty, prod_id))
            cursor.execute(
                "INSERT INTO Detalle_Ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)",
                (venta_id, prod_id, qty, price, qty * price)
            )
            
        # Close comanda
        cursor.execute("UPDATE Comandas SET estado = 'pagado' WHERE id_comanda = ?", (id,))
        conn.commit()
        return jsonify({'success': True, 'venta_id': venta_id})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals(): conn.close()


# --- ANALYTICS ---
@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # 1. Ventas de los ultimos 7 dias
        query_ventas = '''
            SELECT date(fecha) as dia, SUM(total) as total_dia 
            FROM Ventas 
            GROUP BY date(fecha) 
            ORDER BY date(fecha) DESC 
            LIMIT 7
        '''
        ventas_rows = cursor.execute(query_ventas).fetchall()
        
        # Reverse to have chronological order (oldest to newest)
        ventas_rows.reverse()
        ventas_x = [r['dia'] for r in ventas_rows]
        ventas_y = [r['total_dia'] for r in ventas_rows]
        
        # 2. Top 5 Productos Mas Vendidos
        query_top = '''
            SELECT p.nombre_producto, SUM(dv.cantidad) as total_vendido
            FROM Detalle_Ventas dv
            JOIN Productos p ON dv.id_producto = p.id_producto
            GROUP BY dv.id_producto
            ORDER BY total_vendido DESC
            LIMIT 5
        '''
        top_rows = cursor.execute(query_top).fetchall()
        top_x = [r['nombre_producto'] for r in top_rows]
        top_y = [r['total_vendido'] for r in top_rows]
        
        return jsonify({
            'ventas_dias': ventas_x,
            'ventas_totales': ventas_y,
            'top_nombres': top_x,
            'top_cantidades': top_y
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

# --- EXPORTS ---


import csv
from io import StringIO
from flask import make_response

@app.route('/api/export/<table_name>', methods=['GET'])
def export_table(table_name):
    valid_tables = ['Productos', 'Clientes', 'Proveedores', 'Ventas']
    if table_name not in valid_tables:
        return jsonify({'error': 'Table not valid for export'}), 400
        
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(f'SELECT * FROM {table_name}')
        rows = cursor.fetchall()
        
        # Create CSV in memory
        si = StringIO()
        si.write('\ufeff') # UTF-8 with BOM for Excel
        cw = csv.writer(si, delimiter=';')
        
        if rows:
            # Write Headers
            cw.writerow(rows[0].keys())
            # Write Data
            cw.writerows([[dict(r).get(key, '') for key in rows[0].keys()] for r in rows])
        else:
            cw.writerow(['No data available'])
            
        output = make_response(si.getvalue())
        output.headers['Content-Disposition'] = f'attachment; filename={table_name.lower()}_export.csv'
        output.headers['Content-type'] = 'text/csv; charset=utf-8'
        return output
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if 'conn' in locals():
            conn.close()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    app.run(host='0.0.0.0', debug=True, port=port)
