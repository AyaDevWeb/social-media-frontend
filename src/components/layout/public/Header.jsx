import React from 'react';
import { useLocation } from 'react-router-dom';
import logoB from '../../../assets/img/logoB.png';

export const Header = () => {
    const { pathname } = useLocation();

    if (pathname === '/register') {
        return null;
    }

    return (
        <header className="logo-offset">
            <div className="d-flex align-items-center">
                <img
                    src={logoB}
                    alt="AYANET Logo"
                    className="navbar__logo"
                />
            </div>
        </header>
    );
};
