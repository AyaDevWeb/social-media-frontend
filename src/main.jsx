//Importaciones obligatorias de react
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider.jsx';
import { ThemeProvider } from './context/Theme.jsx';
import { ChatProvider } from './context/ChatContext.jsx';
import SocketProvider from './context/SocketProvider.jsx';
import App from './App.jsx';

//Importar recursos
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './assets/fonts/fontawesome-free-6.1.2-web/css/all.css';

//Arrancar app de react
createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <AuthProvider>
            <SocketProvider>
                <ChatProvider>
                    <ThemeProvider>
                        <App />
                    </ThemeProvider>
                </ChatProvider>
            </SocketProvider>
        </AuthProvider>
    </BrowserRouter>
);
