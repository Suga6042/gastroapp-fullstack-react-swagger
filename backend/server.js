const express = require('express');
const cors = require('cors');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Configuración OpenAPI 3.0 con Swagger
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'GastroApp API REST',
            version: '1.0.0',
            description: 'Servicios RESTful para gestión de comandas e inventario en tiempo real'
        },
        servers: [{ url: `http://localhost:${PORT}` }]
    },
    apis: ['./server.js']
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Datos iniciales en memoria (Comandas e Inventario base)
let comandas = [
    { id: 1, mesa: 4, plato: 'Bandeja Típica', cantidad: 2, precio: 32000, estado: 'En preparación' },
    { id: 2, mesa: 2, plato: 'Cazuela de Mariscos', cantidad: 1, precio: 38000, estado: 'Listo' }
];

let inventario = [
    { id: 1, insumo: 'Porción Proteína Mixta', stock: 25, unidad: 'porciones' },
    { id: 2, insumo: 'Mix Mariscos Frescos', stock: 14, unidad: 'porciones' }
];

/**
 * @swagger
 * /api/comandas:
 *   get:
 *     summary: Lista todas las comandas registradas en salón
 *     responses:
 *       200:
 *         description: Arreglo JSON de comandas activas
 */
app.get('/api/comandas', (req, res) => {
    res.status(200).json(comandas);
});

/**
 * @swagger
 * /api/comandas:
 *   post:
 *     summary: Registra una nueva comanda y descuenta stock del inventario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               mesa:
 *                 type: integer
 *               plato:
 *                 type: string
 *               cantidad:
 *                 type: integer
 *               precio:
 *                 type: number
 *     responses:
 *       201:
 *         description: Comanda creada y enviada a cocina
 */
app.post('/api/comandas', (req, res) => {
    const { mesa, plato, cantidad, precio } = req.body;
    if (!mesa || !plato || !cantidad) {
        return res.status(400).json({ error: 'Mesa, plato y cantidad son obligatorios' });
    }
    const nuevaComanda = {
        id: Date.now(),
        mesa: Number(mesa),
        plato,
        cantidad: Number(cantidad),
        precio: Number(precio || 25000),
        estado: 'En preparación'
    };
    comandas.push(nuevaComanda);

    // Descuento automático proporcional en inventario
    if (inventario.length > 0) {
        inventario[0].stock = Math.max(0, inventario[0].stock - Number(cantidad));
    }

    res.status(201).json({ comanda: nuevaComanda, inventario });
});

/**
 * @swagger
 * /api/comandas/{id}/despachar:
 *   patch:
 *     summary: Cambia el estado de la comanda a Listo en cocina
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Comanda actualizada exitosamente
 */
app.patch('/api/comandas/:id/despachar', (req, res) => {
    const id = Number(req.params.id);
    comandas = comandas.map(c => c.id === id ? { ...c, estado: 'Listo' } : c);
    const actualizada = comandas.find(c => c.id === id);
    res.status(200).json(actualizada);
});

/**
 * @swagger
 * /api/inventario:
 *   get:
 *     summary: Consulta existencias actuales de insumos en bodega
 *     responses:
 *       200:
 *         description: Lista de insumos disponibles
 */
app.get('/api/inventario', (req, res) => {
    res.status(200).json(inventario);
});

app.listen(PORT, () => {
    console.log(`GastroApp Back-End activo en http://localhost:${PORT}`);
    console.log(`Documentación Swagger UI en http://localhost:${PORT}/api-docs`);
});