const SUPABASE_URL = "https://xsodgxccexduruqbjweb.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzb2RneGNjZXhkdXJ1cWJqd2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MDU2ODcsImV4cCI6MjA5Mjk4MTY4N30.KwUp6g5-_SNsoiocr5d6qdlzo1SlFY0XsvIUitg6wNI";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


async function verificarAcceso() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) window.location.href = "index.html";
}
verificarAcceso();

// ===============================
// CARGAR DATOS
// ===============================
// ===============================
// CARGAR DATOS (VERSIÓN COMPLETA)
// ===============================
async function cargarDatos() {
    let contenedor = document.getElementById("contenedor");

    try {
        // 1. Cargamos territorios, vendedores, ventas y sectores en paralelo
        // NOTA: Asegúrate que en Supabase la tabla se llame "sector" o "sectores"
        const [resTerritorios, resVendedores, resVentas, resSectores] = await Promise.all([
            supabaseClient.from("territorio").select("*").order("id"),
            supabaseClient.from("vendedores").select("*").order("id"),
            supabaseClient.from("ventas").select("*"),
            supabaseClient.from("sector").select("*") // Cambiar a "sectores" si así se llama en tu DB
        ]);

        // Verificamos si hubo errores en las consultas principales
        if (resTerritorios.error || resVendedores.error) {
            throw new Error("Error al obtener datos de Supabase");
        }

        const territorios = resTerritorios.data;
        const vendedores = resVendedores.data;
        const ventas = resVentas.data || [];
        const sectores = resSectores.data || [];

        contenedor.innerHTML = "";

        if (!territorios || territorios.length === 0) {
            contenedor.innerHTML = "<div class='alert alert-info text-center'>No hay territorios registrados.</div>";
            return;
        }

        // 2. Generamos el HTML por cada territorio
        territorios.forEach(t => {
            let html = `
                <div class="card mb-5 shadow border-0" style="border-radius: 15px; overflow: hidden;">
                    <div class="card-header d-flex justify-content-between align-items-center py-3" 
                         style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white;">
                        <h4 class="mb-0 fw-bold">
                            <span class="me-2">📍</span>${t.nombre_territorio}
                        </h4>
                        <span class="badge bg-white text-primary fw-bold px-3 py-2" style="border-radius: 50px; font-size: 0.8rem;">
                            REPORTE MENSUAL
                        </span>
                    </div>
                    
                    <div class="card-body p-0">
                        <div class="table-responsive">
                            <table class="table table-hover text-center align-middle mb-0">
                                <thead style="background-color: #f8f9fa;">
                                    <tr class="text-uppercase text-secondary" style="font-size: 0.75rem; letter-spacing: 1px;">
                                        <th class="py-3">Vendedor</th>
                                        <th>Correo Electrónico</th>
                                        <th>Sector Asignado</th>
                                        <th>Total Ventas</th>
                                        <th style="width: 150px;">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
            `;

            // Filtrar vendedores que pertenecen a este territorio
            const vendedoresFiltrados = vendedores.filter(v => v.territorio_id == t.id);

            if (vendedoresFiltrados.length === 0) {
                html += `<tr><td colspan="5" class="py-4 text-muted">No hay vendedores asignados a este territorio</td></tr>`;
            } else {
                vendedoresFiltrados.forEach(v => {
                    // Lógica para obtener el nombre del sector
                    const datosSector = sectores.find(s => s.id == v.sector_id);
                    const nombreSector = datosSector ? (datosSector.nombre_sector || datosSector.nombre) : "---";
                    
                    // Contar ventas del vendedor
                    const totalVentas = ventas.filter(ve => ve.vendedor_id == v.id).length;
                    
                    html += `
                        <tr>
                            <td class="fw-bold text-dark">${v.nombre}</td>
                            <td class="text-muted" style="font-size: 0.9rem;">${v.correo || 'N/A'}</td>
                            <td>
                                <span class="badge rounded-pill bg-light text-dark border px-3">
                                    ${nombreSector}
                                </span>
                            </td>
                            <td>
                                <span class="badge bg-dark fs-6 px-3">${totalVentas}</span>
                            </td>
                            <td>
                                <div class="btn-group shadow-sm">
                                    <button class="btn btn-success btn-sm px-3" onclick="sumar(${v.id})" title="Sumar Venta">＋</button>
                                    <button class="btn btn-danger btn-sm px-3" onclick="restar(${v.id})" title="Restar Venta">－</button>
                                </div>
                            </td>
                        </tr>
                    `;
                });
            }

            html += `
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
            contenedor.innerHTML += html;
        });

    } catch (error) {
        console.error("Error crítico en cargarDatos:", error);
        contenedor.innerHTML = `
            <div class="alert alert-danger text-center shadow-sm">
                <h5 class="alert-heading">Error al cargar la información</h5>
                <p>No se pudo conectar correctamente con la base de datos o una tabla no existe.</p>
                <hr>
                <button class="btn btn-outline-danger btn-sm" onclick="cargarDatos()">Reintentar</button>
            </div>
        `;
    }
}
// ===============================
// ACCIONES: SUMAR Y RESTAR
// ===============================
async function sumar(vendedor_id) {
    await supabaseClient.from("ventas").insert([{ vendedor_id }]);
    cargarDatos();
}

async function restar(vendedor_id) {
    // Buscamos la última venta de ese vendedor para borrar solo una
    let { data } = await supabaseClient
        .from("ventas")
        .select("id")
        .eq("vendedor_id", vendedor_id)
        .order("id", { ascending: false })
        .limit(1);

    if (data && data.length > 0) {
        await supabaseClient.from("ventas").delete().eq("id", data[0].id);
    }
    cargarDatos();
}

// ===============================
// FINALIZAR RONDA (LIMPIAR MES)
// ===============================
async function finalizarRonda() {
    const confirmacion = confirm("⚠️ ¿ESTÁS SEGURO?\n\nEsta acción eliminará todas las ventas actuales de la base de datos para iniciar un nuevo mes. Asegúrate de haber descargado el PDF primero.");

    if (confirmacion) {
        // En Supabase, para borrar todo se suele usar un filtro que siempre sea verdadero
        // Por ejemplo, borrar donde el ID sea mayor a 0.
        const { error } = await supabaseClient
            .from("ventas")
            .delete()
            .gt("id", 0); 

        if (error) {
            console.error("Error al limpiar:", error);
            alert("No se pudieron borrar los datos. Revisa los permisos RLS en Supabase.");
        } else {
            alert("Ronda finalizada. Los contadores han vuelto a cero.");
            cargarDatos();
        }
    }
}

// ===============================
// EXPORTAR PDF
// ===============================
async function exportarPDF() {
    const { jsPDF } = window.jspdf;
    const area = document.getElementById("contenedor");

    // Bloqueamos botones temporalmente para que no salgan en el PDF
    const botones = document.querySelectorAll('button');
    botones.forEach(b => b.style.display = 'none');

    const canvas = await html2canvas(area, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const imgWidth = 190;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.setFontSize(18);
    pdf.text("Reporte Mensual de Ventas", 15, 20);
    pdf.setFontSize(10);
    pdf.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 15, 28);

    pdf.addImage(imgData, "PNG", 10, 35, imgWidth, imgHeight);
    
    // Restauramos los botones
    botones.forEach(b => b.style.display = 'inline-block');

    pdf.save(`Reporte_Ventas_${new Date().getMonth() + 1}.pdf`);
}

async function cerrarSesion() {
    await supabaseClient.auth.signOut();
    window.location.href = "login.html";
}

// Inicio
cargarDatos();