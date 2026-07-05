import { Global } from './global';

export const buildAvatarUrl = (avatarName) => {
    if (!avatarName || avatarName === 'default.png') {
        return null;
    }

    return `${Global.urlApi}user/avatar/${avatarName}`;
};
