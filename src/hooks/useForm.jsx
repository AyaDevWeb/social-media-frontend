import React, { useState } from 'react';

// Hook para manejar formularios controlados
export const useForm = (initialObj = {}) => {

    // Estado del formulario
    const [form, setForm] = useState(initialObj);

    // Maneja los cambios en los inputs
    const changed = ({ target }) => {
        const { name, value } = target;

        setForm({
            ...form,
            [name]: value
        });
    };

    return {
        form,
        changed
    };
}


