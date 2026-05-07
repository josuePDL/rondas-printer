const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

 //==========================
// LOGIN
// ==========================
async function verificarAcceso(){
    const { data:{session} } = await supabaseClient.auth.getSession();
    if(!session) window.location.href = "index.html";
}
verificarAcceso();

// ==========================
// TERRITORIOS
// ==========================
async function cargarTerritorios(){

    const {data,error} = await supabaseClient
    .from("territorio")
    .select("*")
    .order("nombre_territorio");

    if(error) return;

    let html = `<option value="">Seleccione</option>`;

    data.forEach(x=>{
        html += `<option value="${x.id}">${x.nombre_territorio}</option>`;
    });

    document.getElementById("territorio").innerHTML = html;
}

// ==========================
// SECTORES
// ==========================
async function cargarSectores(){

    const {data,error} = await supabaseClient
    .from("sector")
    .select("*")
    .order("nombre_sector");

    if(error) return;

    let html = `<option value="">Seleccione</option>`;

    data.forEach(x=>{
        html += `<option value="${x.id}">${x.nombre_sector}</option>`;
    });

    document.getElementById("sector").innerHTML = html;
}

// ==========================
// GUARDAR
// ==========================
async function guardarVendedor(){

    let nombre = document.getElementById("nombre").value.trim();
    let correo = document.getElementById("correo").value.trim();
    let territorio = document.getElementById("territorio").value;
    let sector = document.getElementById("sector").value;

    if(nombre==="" || territorio==="" || sector===""){
        alert("Completa todos los campos");
        return;
    }

    const {error} = await supabaseClient
    .from("vendedores")
    .insert([{
        nombre:nombre,
        correo:correo,
        territorio_id:territorio,
        sector_id:sector
    }]);

    if(error){
        alert(error.message);
        return;
    }

    document.getElementById("nombre").value="";
    document.getElementById("correo").value="";
    document.getElementById("territorio").value="";
    document.getElementById("sector").value="";

    cargarVendedores();
}

// ==========================
// LISTAR
// ==========================
async function cargarVendedores(){

const {data,error} = await supabaseClient
.from("vendedores")
.select(`
id,
nombre,
correo,
territorio:territorio_id(nombre_territorio),
sector:sector_id(nombre_sector)
`)
.order("id");

if(error){
console.log(error);
return;
}

let html = "";

data.forEach(v=>{

html += `
<tr>
<td>${v.nombre}</td>
<td>${v.correo || ""}</td>
<td>${v.territorio?.nombre_territorio || "-"}</td>
<td>${v.sector?.nombre_sector || "-"}</td>
<td>
<button class="btn btn-danger btn-sm"
onclick="eliminarVendedor(${v.id})">
Eliminar
</button>
</td>
</tr>
`;

});

document.getElementById("tabla").innerHTML = html;
document.getElementById("total").innerText = data.length + " registros";

}

// ==========================
// ELIMINAR
// ==========================
async function eliminarVendedor(id){

if(!confirm("¿Eliminar vendedor?")) return;

await supabaseClient
.from("vendedores")
.delete()
.eq("id",id);

cargarVendedores();

}

// ==========================
// FILTRO
// ==========================
function filtrar(){

let filtro = document.getElementById("buscar").value.toLowerCase();
let filas = document.querySelectorAll("#tabla tr");

filas.forEach(f=>{

f.style.display =
f.innerText.toLowerCase().includes(filtro)
? ""
: "none";

});

}

// ==========================
// SALIR
// ==========================
async function cerrarSesion(){
await supabaseClient.auth.signOut();
window.location.href = "index.html";
}

// ==========================
// INICIO
// ==========================
cargarTerritorios();
cargarSectores();
cargarVendedores();