const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


async function verificarAcceso() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) window.location.href = "index.html";
}
verificarAcceso();

// ===== GUARDAR TERRITORIO =====
async function guardarTerritorio() {

  const nombreInput = document.getElementById("nombre");
  const nombre = nombreInput.value.trim();

  if (nombre === "") {
    alert("Escribe el nombre del territorio");
    return;
  }

  const { error } = await supabaseClient
    .from("territorio")
    .insert([
      {
        nombre_territorio: nombre
      }
    ]);

  if (error) {
    alert("Error al guardar");
    console.log(error);
    return;
  }

  nombreInput.value = "";
  cargarTerritorios();
}

// ===== CARGAR TERRITORIOS =====
async function cargarTerritorios() {

  const { data, error } = await supabaseClient
    .from("territorio")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.log(error);
    return;
  }

  let html = "";

  data.forEach(t => {
    html += `
      <tr>
        <td>${t.id}</td>
        <td>${t.nombre_territorio}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="eliminarTerritorio(${t.id})">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  });

  document.getElementById("tablaTerritorios").innerHTML = html;
}

// ===== ELIMINAR =====
async function eliminarTerritorio(id) {

  if (!confirm("¿Eliminar territorio?")) return;

  const { error } = await supabaseClient
    .from("territorio")
    .delete()
    .eq("id", id);

  if (error) {
    console.log(error);
    return;
  }

  cargarTerritorios();
}

async function cerrarSesion() {
    await supabaseClient.auth.signOut();
    window.location.href = "login.html";
}

// ===== INICIO =====
cargarTerritorios();