const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function verificarAcceso() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) window.location.href = "index.html";
}
verificarAcceso();

// ===== CARGAR TERRITORIOS =====
async function cargarTerritorios() {
    const { data, error } = await supabaseClient.from("territorio").select("*").order("nombre_territorio");
    if (error) return console.log(error);

    let html = `<option value="">Seleccione territorio</option>`;
    data.forEach(t => { html += `<option value="${t.id}">${t.nombre_territorio}</option>`; });
    document.getElementById("territorio").innerHTML = html;
}

// ===== CARGAR SECTORES (NUEVO) =====
async function cargarSectores() {
    const { data, error } = await supabaseClient.from("sector").select("*").order("nombre_sector");
    if (error) return console.log(error);

    let html = `<option value="">Seleccione sector</option>`;
    data.forEach(s => { html += `<option value="${s.id}">${s.nombre_sector}</option>`; });
    document.getElementById("sector").innerHTML = html;
}

// ===== GUARDAR VENDEDOR (ACTUALIZADO) =====
async function guardarVendedor() {
    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const territorio_id = document.getElementById("territorio").value;
    const sector_id = document.getElementById("sector").value; // Capturamos sector

    if (nombre === "" || territorio_id === "" || sector_id === "") {
        alert("Completa todos los campos, incluyendo el sector.");
        return;
    }

    const { error } = await supabaseClient
        .from("vendedores")
        .insert([{ 
            nombre, 
            correo, 
            territorio_id, 
            sector_id 
        }]);

    if (error) {
        console.log(error);
        alert("Error al guardar: " + error.message);
        return;
    }

    // Limpiar campos
    document.getElementById("nombre").value = "";
    document.getElementById("correo").value = "";
    document.getElementById("territorio").value = "";
    document.getElementById("sector").value = "";

    cargarVendedores();
}

// ===== LISTAR VENDEDORES (ACTUALIZADO) =====
async function cargarVendedores() {
    const { data, error } = await supabaseClient
        .from("vendedores")
        .select(`
            id,
            nombre,
            correo,
            territorio:territorio_id (nombre_territorio),
            sector:sector_id (nombre_sector)
        `)
        .order("id");

    if (error) return console.log(error);

    let html = "";
    data.forEach(v => {
        html += `
            <tr>
                <td>${v.nombre}</td>
                <td>${v.correo ?? ""}</td>
                <td>${v.territorio?.nombre_territorio ?? "N/A"}</td>
                <td>${v.sector?.nombre_sector ?? "N/A"}</td> <td>
                    <button class="btn btn-danger btn-sm" onclick="eliminarVendedor(${v.id})">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    });
    document.getElementById("tabla").innerHTML = html;
}

async function eliminarVendedor(id) {
    if (!confirm("¿Deseas eliminar este vendedor?")) return;
    const { error } = await supabaseClient.from("vendedores").delete().eq("id", id);
    if (error) alert("No se pudo eliminar");
    cargarVendedores();
}

async function cerrarSesion() {
    await supabaseClient.auth.signOut();
    window.location.href = "index.html";
}

// ===== INICIO =====
cargarTerritorios();
cargarSectores(); // Llamada a la nueva función
cargarVendedores();