import React, { useContext, useEffect } from 'react';
import { ThemeContext } from '../../context/Theme.jsx';

import sunIcon from '../../assets/img/sun.svg';
import moonIcon from '../../assets/img/moon.svg';

export const FancyToggle = () => {
    const { darkMode, setDarkMode } = useContext(ThemeContext);

    useEffect(() => {
        if (darkMode) {
            document.body.classList.add("dark-mode");
        } else {
            document.body.classList.remove("dark-mode");
        }
    }, [darkMode]);

    return (
        <button
            onClick={() => setDarkMode(!darkMode)}
            className="fancy-toggle"
            style={{ marginLeft: "12px" }}
        >
            <img
                src={darkMode ? moonIcon : sunIcon}
                alt="Theme icon"
                className="fancy-toggle__icon"
            />
        </button>
    );
};
