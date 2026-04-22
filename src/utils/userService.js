const USER_STORAGE_KEY = 'music_app_users';
const CURRENT_USER_KEY = 'currentUserInfo';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

export function initUsers() {
    const users = getUsers();
    if (!users || users.length === 0) {
        const adminUser = {
            id: 1,
            phone: ADMIN_USERNAME,
            password: ADMIN_PASSWORD,
            nickname: '管理员',
            avatarUrl: 'imgs/userIcon.png',
            userId: 1,
            isAdmin: true,
            createTime: Date.now()
        };
        saveUsers([adminUser]);
        return adminUser;
    }
    return null;
}

export function getUsers() {
    const usersStr = localStorage.getItem(USER_STORAGE_KEY);
    return usersStr ? JSON.parse(usersStr) : [];
}

export function saveUsers(users) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
}

export function findUserByPhone(phone) {
    const users = getUsers();
    return users.find(user => user.phone === phone);
}

export function login(phone, password) {
    initUsers();
    const user = findUserByPhone(phone);
    if (user && user.password === password) {
        const userInfo = { ...user };
        delete userInfo.password;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userInfo));
        return {
            success: true,
            user: userInfo,
            cookie: 'mock_cookie_' + Date.now()
        };
    }
    return {
        success: false,
        message: '手机号或密码错误'
    };
}

export function register(phone, password, nickname) {
    initUsers();
    if (findUserByPhone(phone)) {
        return {
            success: false,
            message: '该手机号已被注册'
        };
    }
    
    const users = getUsers();
    const newUser = {
        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 2,
        phone: phone,
        password: password,
        nickname: nickname || '用户' + phone.slice(-4),
        avatarUrl: 'imgs/userIcon.png',
        userId: users.length > 0 ? Math.max(...users.map(u => u.userId)) + 1 : 2,
        isAdmin: false,
        createTime: Date.now()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    const userInfo = { ...newUser };
    delete userInfo.password;
    
    return {
        success: true,
        user: userInfo,
        message: '注册成功'
    };
}

export function logout() {
    localStorage.setItem(CURRENT_USER_KEY, null);
}

export function getCurrentUser() {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr && userStr !== 'null' ? JSON.parse(userStr) : null;
}

export function isLoggedIn() {
    return getCurrentUser() !== null;
}
