import { useState, useContext } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { GastroProvider, GastroContext } from './Context/GastroContext';

function VistaMeseros() {
    const { comandas, crearComanda } = useContext(GastroContext);
    const [mesa, setMesa] = useState('');
    const [plato, setPlato] = useState('');
    const [cantidad, setCantidad] = useState(1);

    const manejarPedido = async (e) => {
        e.preventDefault();
        if (!mesa || !plato.trim()) return;
        await crearComanda({ mesa, plato, cantidad, precio: 28000 });
        setMesa('');
        setPlato('');
        setCantidad(1);
    };

    return (
        <section>
            <h2>Punto de Venta (POS) - Toma de Comandas</h2>
            <form onSubmit={manejarPedido} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <input type="number" value={mesa} onChange={(e) => setMesa(e.target.value)} placeholder="N° Mesa" required />
                <input type="text" value={plato} onChange={(e) => setPlato(e.target.value)} placeholder="Nombre del plato" required />
                <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
                <button type="submit">Enviar Comanda a Cocina</button>
            </form>
            <h3>Órdenes Activas en Salón ({comandas.length})</h3>
            <ul>
                {comandas.map((c) => (
                    <li key={c.id}>
                        Mesa {c.mesa}: {c.cantidad}x {c.plato} — <strong>{c.estado}</strong>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function VistaCocina() {
    const { comandas, despacharComanda } = useContext(GastroContext);
    return (
        <section>
            <h2>Monitor de Cocina (KDS)</h2>
            {comandas.map((c) => (
                <article key={c.id} style={{ border: '1px solid #ccc', padding: '12px', marginBottom: '8px', borderRadius: '6px' }}>
                    <h4>Mesa #{c.mesa} — {c.cantidad}x {c.plato}</h4>
                    <p>Estado: {c.estado}</p>
                    {c.estado === 'En preparación' && (
                        <button onClick={() => despacharComanda(c.id)}>Marcar Pedido Listo</button>
                    )}
                </article>
            ))}
        </section>
    );
}

function VistaInventario() {
    const { inventario } = useContext(GastroContext);
    return (
        <section>
            <h2>Control de Inventario en Tiempo Real</h2>
            <ul>
                {inventario.map((item) => (
                    <li key={item.id}>
                        {item.insumo}: <strong>{item.stock} {item.unidad}</strong>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function App() {
    return (
        <GastroProvider>
            <BrowserRouter>
                <div style={{ maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif', padding: '20px' }}>
                    <header style={{ borderBottom: '2px solid #eee', paddingBottom: '12px', marginBottom: '20px' }}>
                        <h1>GastroApp — Sistema Integral Gastronómico</h1>
                        <nav style={{ display: 'flex', gap: '16px' }}>
                            <Link to="/">Salón y POS</Link>
                            <Link to="/cocina">Cocina (KDS)</Link>
                            <Link to="/inventario">Inventario</Link>
                        </nav>
                    </header>
                    <main>
                        <Routes>
                            <Route path="/" element={<VistaMeseros />} />
                            <Route path="/cocina" element={<VistaCocina />} />
                            <Route path="/inventario" element={<VistaInventario />} />
                        </Routes>
                    </main>
                </div>
            </BrowserRouter>
        </GastroProvider>
    );
}
