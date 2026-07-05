import { createContext, useContext } from "react";

/**
 * Contexto para compartir la instancia de Socket.IO a lo largo de la app.
 *
 * @module SocketContext
 * @type {React.Context}
 */
export const SocketContext = createContext(null);

/**
 * Hook personalizado para acceder fácilmente al socket desde cualquier componente.
 *
 * @returns {Socket|null}
 */
export const useSocket = () => useContext(SocketContext);
