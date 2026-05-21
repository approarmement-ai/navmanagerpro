const INITIAL_DATA = {
    users: [
        {
            id: "admin_01",
            username: "Administrateur",
            role: "Administrateur",
            password: "admin",
            avatar: `<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/>`,
            permissions: ["GestInvest Pro", "Supply Manager Pro"],
            isBlocked: false
        },
        {
            id: "user_01",
            username: "Opérateur Logistique",
            role: "Utilisateur",
            password: "user",
            avatar: `<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>`,
            permissions: ["Supply Manager Pro"],
            isBlocked: false
        }
    ]
};

if (!localStorage.getItem('erp_session_data')) {
    localStorage.setItem('erp_session_data', JSON.stringify(INITIAL_DATA));
}

let appData = JSON.parse(localStorage.getItem('erp_session_data'));
let currentSessionUser = null;

const loginContainer = document.getElementById('loginContainer');
const appDashboard = document.getElementById('appDashboard');
const adminInterface = document.getElementById('adminInterface');
const userInterface = document.getElementById('userInterface');
const currentUserDisplay = document.getElementById('currentUserDisplay');
const logoutBtn = document.getElementById('logoutBtn');
const usersTableBody = document.getElementById('usersTableBody');
const createUserForm = document.getElementById('createUserForm');
const userAppsGrid = document.getElementById('userAppsGrid');

const userSelect = document.getElementById('userSelect');
const avatarContainer = document.getElementById('avatarContainer');
const avatarSvg = document.getElementById('avatarSvg');
const passwordInput = document.getElementById('passwordInput');
const togglePasswordBtn = document.getElementById('togglePassword');
const eyeIcon = document.getElementById('eyeIcon');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

const passwordModal = document.getElementById('passwordModal');
const openForgotModalBtn = document.getElementById('openForgotModal');
const closeModalBtn = document.getElementById('closeModal');
const changePasswordForm = document.getElementById('changePasswordForm');
const modalError = document.getElementById('modalError');

function initUserSelect() {
    userSelect.innerHTML = appData.users.map(user => 
        `<option value="${user.id}">${user.username} (${user.role})</option>`
    ).join('');
    if(appData.users.length > 0) {
        updateAvatar(appData.users[0].id);
    }
}

function updateAvatar(userId) {
    const user = appData.users.find(u => u.id === userId);
    if (!user) return;

    avatarContainer.classList.add('animate');
    
    setTimeout(() => {
        avatarSvg.innerHTML = user.avatar;
        avatarContainer.classList.remove('animate');
    }, 200);
}

function clearErrors() {
    passwordInput.classList.remove('input-error');
    loginError.style.display = 'none';
    modalError.style.display = 'none';
    
    const modalInputs = changePasswordForm.querySelectorAll('.form-input');
    modalInputs.forEach(input => input.classList.remove('input-error'));
}

userSelect.addEventListener('change', (e) => {
    updateAvatar(e.target.value);
    clearErrors();
    passwordInput.value = '';
});

togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    
    if (isPassword) {
        eyeIcon.innerHTML = `<path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.82l2.92 2.92c1.51-1.26 2.7-2.89 3.44-4.74-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.01-.16c0-1.66-1.34-3-3-3l-.16.01z"/>`;
    } else {
        eyeIcon.innerHTML = `<path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>`;
    }
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();
    
    const selectedUserId = userSelect.value;
    const currentPassword = passwordInput.value;
    
    const user = appData.users.find(u => u.id === selectedUserId);
    
    if (user && user.password === currentPassword) {
        if (user.isBlocked) {
            passwordInput.classList.add('input-error');
            loginError.textContent = "Ce compte a été bloqué par l'administrateur.";
            loginError.style.display = 'block';
            return;
        }
        currentSessionUser = user;
        showDashboard();
    } else {
        passwordInput.classList.add('input-error');
        loginError.textContent = "Mot de passe incorrect.";
        loginError.style.display = 'block';
    }
});

openForgotModalBtn.addEventListener('click', () => {
    passwordModal.classList.add('active');
    passwordModal.setAttribute('aria-hidden', 'false');
});

function closeModal() {
    passwordModal.classList.remove('active');
    passwordModal.setAttribute('aria-hidden', 'true');
    changePasswordForm.reset();
    clearErrors();
}

closeModalBtn.addEventListener('click', closeModal);

passwordModal.addEventListener('click', (e) => {
    if (e.target === passwordModal) closeModal();
});

changePasswordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();
    
    const selectedUserId = userSelect.value;
    const oldPwd = document.getElementById('oldPassword').value;
    const newPwd = document.getElementById('newPassword').value;
    const confirmPwd = document.getElementById('confirmPassword').value;
    
    const userIndex = appData.users.findIndex(u => u.id === selectedUserId);
    const user = appData.users[userIndex];
    
    let hasError = false;

    if (user.password !== oldPwd) {
        document.getElementById('oldPassword').classList.add('input-error');
        hasError = true;
    }
    if (newPwd !== confirmPwd || newPwd === '') {
        document.getElementById('newPassword').classList.add('input-error');
        document.getElementById('confirmPassword').classList.add('input-error');
        hasError = true;
    }

    if (hasError) {
        modalError.style.display = 'block';
        return;
    }

    appData.users[userIndex].password = newPwd;
    saveData();
    
    alert('Mot de passe mis à jour avec succès.');
    closeModal();
    passwordInput.value = '';
});

function saveData() {
    localStorage.setItem('erp_session_data', JSON.stringify(appData));
}

function showDashboard() {
    loginContainer.style.display = 'none';
    appDashboard.style.display = 'flex';
    currentUserDisplay.textContent = `${currentSessionUser.username} (${currentSessionUser.role})`;

    if (currentSessionUser.role === 'Administrateur') {
        adminInterface.style.display = 'block';
        userInterface.style.display = 'none';
        renderUsersTable();
    } else {
        adminInterface.style.display = 'none';
        userInterface.style.display = 'block';
        renderUserApps();
    }
}

logoutBtn.addEventListener('click', () => {
    currentSessionUser = null;
    appDashboard.style.display = 'none';
    loginContainer.style.display = 'flex';
    passwordInput.value = '';
    initUserSelect();
});

function renderUsersTable() {
    usersTableBody.innerHTML = appData.users.map(user => {
        if (user.id === 'admin_01') return ''; 
        
        const hasGestInvest = user.permissions.includes('GestInvest Pro') ? 'checked' : '';
        const hasSupplyManager = user.permissions.includes('Supply Manager Pro') ? 'checked' : '';
        
        return `
            <tr>
                <td><strong>${user.username}</strong></td>
                <td>${user.role}</td>
                <td>
                    <label class="checkbox-label">
                        <input type="checkbox" ${hasGestInvest} onchange="togglePermission('${user.id}', 'GestInvest Pro')"> GestInvest
                    </label>
                    <label class="checkbox-label">
                        <input type="checkbox" ${hasSupplyManager} onchange="togglePermission('${user.id}', 'Supply Manager Pro')"> SupplyManager
                    </label>
                </td>
                <td>
                    <span class="status-badge ${user.isBlocked ? 'blocked' : 'active'}">
                        ${user.isBlocked ? 'Bloqué' : 'Actif'}
                    </span>
                </td>
                <td>
                    <button class="btn-action block-btn" onclick="toggleBlockUser('${user.id}')">
                        ${user.isBlocked ? 'Débloquer' : 'Bloquer'}
                    </button>
                    <button class="btn-action reset-btn" onclick="resetPassword('${user.id}')">Réinitialiser</button>
                    <button class="btn-action delete-btn" onclick="deleteUser('${user.id}')">Supprimer</button>
                </td>
            </tr>
        `;
    }).join('');
}

function renderUserApps() {
    if (currentSessionUser.permissions.length === 0) {
        userAppsGrid.innerHTML = '<p style="color: var(--color-error); font-size: 14px;">Aucune section autorisée par l’administrateur.</p>';
        return;
    }
    
    userAppsGrid.innerHTML = currentSessionUser.permissions.map(app => `
        <button class="app-link-card" onclick="alert('Ouverture de ${app}')">
            <h3>${app}</h3>
            <p>Accès autorisé</p>
        </button>
    `).join('');
}

window.togglePermission = function(userId, permission) {
    const user = appData.users.find(u => u.id === userId);
    if (!user) return;
    
    const index = user.permissions.indexOf(permission);
    if (index > -1) {
        user.permissions.splice(index, 1);
    } else {
        user.permissions.push(permission);
    }
    saveData();
};

window.toggleBlockUser = function(userId) {
    const user = appData.users.find(u => u.id === userId);
    if (!user) return;
    
    user.isBlocked = !user.isBlocked;
    saveData();
    renderUsersTable();
};

window.resetPassword = function(userId) {
    const user = appData.users.find(u => u.id === userId);
    if (!user) return;
    
    const newPassword = prompt(`Saisissez le nouveau mot de passe pour ${user.username} :`, "1234");
    if (newPassword) {
        user.password = newPassword;
        saveData();
        alert(`Le mot de passe de ${user.username} a été réinitialisé.`);
    }
};

window.deleteUser = function(userId) {
    if (confirm("Confirmez-vous la suppression de cet utilisateur ?")) {
        appData.users = appData.users.filter(u => u.id !== userId);
        saveData();
        renderUsersTable();
    }
};

createUserForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('newUsername').value;
    const role = document.getElementById('newUserRole').value;
    const password = document.getElementById('newUserPassword').value;
    
    const newUser = {
        id: "user_" + Date.now(),
        username: username,
        role: role,
        password: password,
        avatar: role === 'Administrateur' ? INITIAL_DATA.users[0].avatar : INITIAL_DATA.users[1].avatar,
        permissions: [],
        isBlocked: false
    };
    
    appData.users.push(newUser);
    saveData();
    createUserForm.reset();
    renderUsersTable();
});

initUserSelect();