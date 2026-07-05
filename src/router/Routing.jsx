import React from 'react';
import { Routes, Route, BrowserRouter, Navigate, Link } from 'react-router-dom';
import { PublicLayout } from '../components/layout/public/PublicLayout';
import { Login } from '../components/user/Login';
import { Register } from '../components/user/Register';
import { PrivateLayout } from '../components/layout/private/PrivateLayout';
import { Feed } from '../components/publication/Feed';
import { AuthProvider } from '../context/AuthProvider';
import { Logout } from '../components/user/Logout';
import { People } from '../components/user/People';
import { Config } from '../components/user/Config';
import { Following } from '../components/follow/Following';
import { Followers } from '../components/follow/Followers';
import { Profile } from '../components/user/Profile';
import ChatPage from "../components/pages/Chat/ChatPage";


export const Routing = () => {
    return (
                <Routes>
                    {/* Rutas parte publica */}
                    <Route path='/' element={<PublicLayout />}>
                        {/* Index referente a la ruta inicial */}
                        <Route index element={<Login />} />
                        <Route path="login" element={<Login />} />
                        <Route path="register" element={<Register />} />
                    </Route>

                    {/* Rutas parte privada */}
                    <Route path='/social' element={<PrivateLayout />}>
                        <Route index element={<Feed />} />
                        <Route path='feed' element={<Feed />} />
                        <Route path='logout' element={<Logout />} />
                        <Route path='people' element={<People />} />
                        <Route path='config' element={<Config />} />
                        <Route path='following/:userId' element={<Following />} />
                        <Route path='followers/:userId' element={<Followers />} />
                        <Route path='profile/:userId' element={<Profile />} />
                        <Route path='chat' element={<ChatPage />} />
                        <Route path='chat/:id' element={<ChatPage />} />
                    </Route>
                    
                    {/* Ruta error 404 */}
                    <Route path='*' element={
                        <>
                            <div>
                                <h1 className='content__error'>Error 404</h1>
                                <Link to="/">Volver al inicio</Link>
                            </div>
                        </>
                    } />
                </Routes>
    )
}
