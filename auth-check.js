const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


async function protegerRuta() {
    const { data: { session } } = await supabaseClient.auth.getSession();

    if (!session) {
        // Si no hay sesión, mandarlo al login
        window.location.href = "index.html"; 
    }
}

// Ejecutar la protección inmediatamente
protegerRuta();

// Escuchar cambios en la autenticación (por si expira la sesión)
supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session) {
        window.location.href = "index.html";
    }
});