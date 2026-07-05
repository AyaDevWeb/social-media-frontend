import { useEffect, useState } from "react";
import { SocketContext } from "./SocketContext";
import { io } from "socket.io-client";
import { Global } from "../helpers/global";

/**
 * SocketProvider
 *
 * Proveedor de contexto que inicializa la conexión WebSocket una sola vez
 * y expone la instancia de Socket.IO a toda la aplicación React.
 *
 * - Conecta al backend usando la URL configurable de `Global.baseUrl`
 * - Incluye el token JWT en el handshake (`auth.token`)
 * - Desconecta automáticamente al desmontar
 *
 * @component
 * @param {ReactNode} children - Componentes hijos que pueden acceder al socket
 */
const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");

        const newSocket = io(Global.baseUrl, {
            transports: ["websocket"],
            auth: { token }
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketProvider;
