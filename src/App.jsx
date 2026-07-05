// Importa el sistema de rutas principal
import { Routing } from './router/Routing';

// Importa el sistema de notificaciones
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Importa el proveedor del socket (ajusta la ruta si lo colocaste en otra carpeta)
import SocketProvider from './context/SocketProvider';

/**
 * App
 *
 * Componente raíz de tu aplicación.
 * Envuelve la app en el contexto de socket para habilitar comunicación en tiempo real.
 */
function App() {
  return (
    <SocketProvider>
      <div className="layout">
        <Routing />
        <ToastContainer position="top-center" autoClose={3000} />
      </div>
    </SocketProvider>
  );
}

export default App;
