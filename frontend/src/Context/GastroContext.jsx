import { createContext, useReducer, useEffect } from 'react';
import axios from 'axios';

export const GastroContext = createContext();

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function gastroReducer(state, action) {
    switch (action.type) {
        case 'INICIALIZAR_DATOS':
            return {
                ...state,
                comandas: action.payload.comandas,
                inventario: action.payload.inventario,
                cargando: false
            };
        case 'NUEVA_COMANDA':
            return {
                ...state,
                comandas: [...state.comandas, action.payload.comanda],
                inventario: action.payload.inventario
            };
        case 'COMANDA_DESPACHADA':
            return {
                ...state,
                comandas: state.comandas.map(c =>
                    c.id === action.payload.id ? action.payload : c
                )
            };
        default:
            return state;
    }
}

export function GastroProvider({ children }) {
    const [state, dispatch] = useReducer(gastroReducer, {
        comandas: [],
        inventario: [],
        cargando: true
    });

    useEffect(() => {
        const cargarSistema = async () => {
            try {
                const [resComandas, resInventario] = await Promise.all([
                    axios.get(`${API_BASE}/comandas`),
                    axios.get(`${API_BASE}/inventario`)
                ]);
                dispatch({
                    type: 'INICIALIZAR_DATOS',
                    payload: { comandas: resComandas.data, inventario: resInventario.data }
                });
            } catch (error) {
                console.error('Error conectando con GastroApp API:', error);
            }
        };
        cargarSistema();
    }, []);

    const crearComanda = async (datosPedido) => {
        const { data } = await axios.post(`${API_BASE}/comandas`, datosPedido);
        dispatch({ type: 'NUEVA_COMANDA', payload: data });
    };

    const despacharComanda = async (id) => {
        const { data } = await axios.patch(`${API_BASE}/comandas/${id}/despachar`);
        dispatch({ type: 'COMANDA_DESPACHADA', payload: data });
    };

    return (
        <GastroContext.Provider value={{ ...state, crearComanda, despacharComanda }}>
            {children}
        </GastroContext.Provider>
    );
}