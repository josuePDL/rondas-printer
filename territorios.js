const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ===============================
// ACCESO
// ===============================
async function verificarAcceso() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) window.location.href = "index.html";
}
verificarAcceso();

// ===============================
// GUARDAR
// ===============================
async function guardarTerritorio() {

    let nombre = document.getElementById("nombre").value.trim();

    if(nombre === ""){
        alert("Escribe un nombre");
        return;
    }

    const { error } = await supabaseClient
    .from("territorio")
    .insert([{ nombre_territorio:nombre }]);

    if(error){
        alert("Error al guardar");
        return;
    }

    document.getElementById("nombre").value = "";
    cargarTerritorios();
}

// ===============================
// LISTAR
// ===============================
async function cargarTerritorios() {

    const { data, error } = await supabaseClient
    .from("territorio")
    .select("*")
    .order("id");

    if(error) return;

    let html = "";

    data.forEach(x=>{

        html += `
        <tr>
            <td>${x.id}</td>
            <td>${x.nombre_territorio}</td>
            <td>
                <button class="btn btn-danger btn-sm"
                onclick="eliminarTerritorio(${x.id})">
                Eliminar
                </button>
            </td>
        </tr>
        `;

    });

    document.getElementById("tablaTerritorios").innerHTML = html;
    document.getElementById("totalRegistros").innerText =
    data.length + " registros";
}

// ===============================
// ELIMINAR
// ===============================
async function eliminarTerritorio(id){

    if(!confirm("¿Eliminar territorio?")) return;

    await supabaseClient
    .from("territorio")
    .delete()
    .eq("id",id);

    cargarTerritorios();
}

// ===============================
// FILTRAR
// ===============================
function filtrarTerritorios(){

    let filtro = document.getElementById("buscar").value.toLowerCase();
    let filas = document.querySelectorAll("#tablaTerritorios tr");

    filas.forEach(f=>{
        f.style.display =
        f.innerText.toLowerCase().includes(filtro)
        ? ""
        : "none";
    });

}

// ===============================
// CERRAR SESION
// ===============================
async function cerrarSesion() {
    await supabaseClient.auth.signOut();
    window.location.href = "login.html";
}

// ===============================
// INICIO
// ===============================
cargarTerritorios();