const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const btnLogin = document.getElementById("btnLogin");
    const mensajeError = document.getElementById("mensajeError");

    // Bloquear botón y limpiar errores previos
    btnLogin.disabled = true;
    btnLogin.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Entrando...';
    mensajeError.classList.add("d-none");

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) throw error;

        // Si el login es exitoso, guardamos la sesión y redirigimos
        alert("¡Bienvenido!");
        window.location.href = "index.html"; // Cambia esto por tu página principal

    } catch (error) {
        mensajeError.innerText = "Error: " + error.message;
        mensajeError.classList.remove("d-none");
    } finally {
        btnLogin.disabled = false;
        btnLogin.innerHTML = 'Iniciar Sesión';
    }
});

// Función opcional para verificar si ya está logueado
async function verificarSesion() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        window.location.href = "inicio.html";
    }
}

verificarSesion();