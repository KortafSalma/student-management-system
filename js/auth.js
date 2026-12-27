const comptesDemo = {
    admin: { email: "admin@app.com", password: "admin123", role: "admin" },
    user: { email: "user@app.com", password: "user123", role: "user" }
};

function verifierIdentifiants(email, password) {
    return Object.values(comptesDemo).find((compte) =>
        compte.email === email.trim().toLowerCase() && compte.password === password
    ) || null;
}

function chargerUtilisateurDepuisStorage() {
    try {
        const user = JSON.parse(localStorage.getItem("currentUser"));
        if (user && typeof user === "object" && !Array.isArray(user)
            && typeof user.email === "string" && ["admin", "user"].includes(user.role)) {
            return user;
        }
    } catch (error) {
        localStorage.removeItem("currentUser");
    }
    return null;
}

function initialiserAuth() {
    const user = chargerUtilisateurDepuisStorage();
    const page = window.location.pathname.toLowerCase();
    const isLoginPage = page.endsWith("/login.html") || page.endsWith("login.html");
    const isDashboardPage = page.endsWith("/index.html") || page.endsWith("index.html") || page.endsWith("/");

    if (!user && isDashboardPage) {
        window.location.replace("login.html");
        return;
    }
    if (user && isLoginPage) {
        window.location.replace("index.html");
        return;
    }
    if (user && isDashboardPage) {
        const userName = document.getElementById("user-name");
        if (userName) userName.textContent = user.email;
    }
    if (!user && isLoginPage) {
        const form = document.getElementById("login-form");
        if (form) form.addEventListener("submit", gererConnexion);
    }
}

function gererConnexion(event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const error = document.getElementById("error-message");
    const utilisateur = verifierIdentifiants(email, password);
    if (!utilisateur) {
        error.textContent = "Email ou mot de passe incorrect.";
        error.hidden = false;
        document.getElementById("login-password").focus();
        return;
    }
    localStorage.setItem("currentUser", JSON.stringify({
        email: utilisateur.email,
        role: utilisateur.role
    }));
    window.location.replace("index.html");
}

function deconnecterUtilisateur() {
    localStorage.removeItem("currentUser");
    window.location.replace("login.html");
}
