const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function verificarAcceso() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) window.location.href = "index.html";
}
verificarAcceso();

// ======================================
// CARGAR DATOS
// ======================================
async function cargarDatos() {
    let contenedor = document.getElementById("contenedor");

    try {
        const [resTerritorios, resVendedores, resVentas, resSectores] = await Promise.all([
            supabaseClient.from("territorio").select("*").order("id"),
            supabaseClient.from("vendedores").select("*").order("id"),
            supabaseClient.from("ventas").select("*"),
            supabaseClient.from("sector").select("*")
        ]);

        const territorios = resTerritorios.data || [];
        const vendedores = resVendedores.data || [];
        const ventas = resVentas.data || [];
        const sectores = resSectores.data || [];

        contenedor.innerHTML = "";

        territorios.forEach(t => {

            let html = `
            <div class="card mb-4 shadow">
                <div class="card-header bg-dark text-white d-flex justify-content-between">
                    <h4>${t.nombre_territorio}</h4>
                    <span class="badge bg-warning text-dark">RONDA ACTIVA</span>
                </div>

                <div class="table-responsive">
                <table class="table table-bordered text-center align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Vendedor</th>
                            <th>Correo</th>
                            <th>Sector</th>
                            <th>Total</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            const vendedoresFiltrados = vendedores.filter(v => v.territorio_id == t.id);

            vendedoresFiltrados.forEach(v => {

                const ventasTotal = ventas.filter(x => x.vendedor_id == v.id).length;

                const sector = sectores.find(s => s.id == v.sector_id);

                html += `
                <tr>
                    <td>${v.nombre}</td>
                    <td>${v.correo || ""}</td>
                    <td>${sector ? sector.nombre_sector : "-"}</td>
                    <td><span class="badge bg-success">${ventasTotal}</span></td>
                    <td>
                        <button class="btn btn-success btn-sm" onclick="sumar(${v.id})">+</button>
                        <button class="btn btn-danger btn-sm" onclick="restar(${v.id})">-</button>
                    </td>
                </tr>
                `;
            });

            html += `
                    </tbody>
                </table>
                </div>
            </div>
            `;

            contenedor.innerHTML += html;
        });

    } catch (error) {
        console.error(error);
        contenedor.innerHTML = `
        <div class="alert alert-danger">
            Error al cargar datos
        </div>
        `;
    }
}

// ======================================
// SUMAR VENTA
// ======================================
async function sumar(vendedor_id) {
    await supabaseClient.from("ventas").insert([{ vendedor_id }]);
    cargarDatos();
}

// ======================================
// RESTAR VENTA
// ======================================
async function restar(vendedor_id) {

    let { data } = await supabaseClient
        .from("ventas")
        .select("id")
        .eq("vendedor_id", vendedor_id)
        .order("id", { ascending: false })
        .limit(1);

    if (data.length > 0) {
        await supabaseClient.from("ventas").delete().eq("id", data[0].id);
    }

    cargarDatos();
}

// ======================================
// FINALIZAR RONDA + GUARDAR HISTORICO
// ======================================
async function finalizarRonda() {

    const confirmar = confirm("¿Cerrar mes y guardar histórico?");

    if (!confirmar) return;

    try {

        const hoy = new Date();
        const mes = hoy.getMonth() + 1;
        const anio = hoy.getFullYear();

        const [resVendedores, resVentas, resTerritorios, resSectores] = await Promise.all([
            supabaseClient.from("vendedores").select("*"),
            supabaseClient.from("ventas").select("*"),
            supabaseClient.from("territorio").select("*"),
            supabaseClient.from("sector").select("*")
        ]);

        const vendedores = resVendedores.data || [];
        const ventas = resVentas.data || [];
        const territorios = resTerritorios.data || [];
        const sectores = resSectores.data || [];

        let historico = [];

        vendedores.forEach(v => {

            const total = ventas.filter(x => x.vendedor_id == v.id).length;

            const territorio = territorios.find(t => t.id == v.territorio_id);
            const sector = sectores.find(s => s.id == v.sector_id);

            historico.push({
                vendedor_id: v.id,
                vendedor_nombre: v.nombre,
                territorio: territorio ? territorio.nombre_territorio : "",
                sector: sector ? sector.nombre_sector : "",
                total_ventas: total,
                mes: mes,
                anio: anio
            });

        });

        await supabaseClient.from("historico_ventas").insert(historico);

        await supabaseClient.from("ventas").delete().gt("id", 0);

        alert("Mes cerrado correctamente");
        cargarDatos();

    } catch (error) {
        console.error(error);
        alert("Error al cerrar ronda");
    }
}

// ======================================
// VER HISTORICO
// ======================================
async function verHistorico() {

    let contenedor = document.getElementById("contenedor");

    const { data } = await supabaseClient
        .from("historico_ventas")
        .select("*")
        .order("anio", { ascending: false })
        .order("mes", { ascending: false });

    let html = `
    <div class="card shadow">
        <div class="card-header bg-primary text-white">
            HISTORICO MENSUAL
        </div>

        <div class="table-responsive">
        <table class="table table-bordered text-center">
            <thead>
                <tr>
                    <th>Mes</th>
                    <th>Año</th>
                    <th>Vendedor</th>
                    <th>Territorio</th>
                    <th>Sector</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
    `;

    data.forEach(x => {
        html += `
        <tr>
            <td>${x.mes}</td>
            <td>${x.anio}</td>
            <td>${x.vendedor_nombre}</td>
            <td>${x.territorio}</td>
            <td>${x.sector}</td>
            <td>${x.total_ventas}</td>
        </tr>
        `;
    });

    html += `
            </tbody>
        </table>
        </div>
    </div>
    `;

    contenedor.innerHTML = html;
}

// ======================================
// CERRAR SESION
// ======================================
async function cerrarSesion() {
    await supabaseClient.auth.signOut();
    window.location.href = "index.html";
}

// ======================================
// INICIO
// ======================================
cargarDatos();