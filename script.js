let registroDeVentas = [];

function registrarVenta() {
    let nombre = document.getElementById("caja-nombre").value;
    let plata = document.getElementById("caja-monto").value;
    let metodo = document.getElementById("caja-pago").value;

    let venta = {
        nombre: nombre,
        monto: Number(plata),
        tipoPago: metodo
    };

    registroDeVentas.push(venta);
    actualizarUltimasVentas();

    document.getElementById("caja-monto").value = "";
    document.getElementById("caja-nombre").value = "";
}

function listarVentas() {
    console.log("Listado completo de ventas:", registroDeVentas);
}

function eliminarVenta(index) {
    registroDeVentas.splice(index, 1);
    actualizarUltimasVentas();
}

function actualizarUltimasVentas() {
    const table = document.getElementById("recent-sales-table");
    const tbody = table.querySelector("tbody");
    const noSales = document.querySelector(".no-sales");

    tbody.innerHTML = "";

    const ultimasVentas = registroDeVentas.slice(-3).reverse();

    if (ultimasVentas.length === 0) {
        table.hidden = true;
        noSales.hidden = false;
        return;
    }

    noSales.hidden = true;
    table.hidden = false;

    ultimasVentas.forEach((venta, index) => {
        const globalIndex = registroDeVentas.length - 1 - index;
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${venta.nombre}</td>
            <td>$${venta.monto.toFixed(2)}</td>
            <td>${venta.tipoPago}</td>
            <td><button class="delete-button" onclick="eliminarVenta(${globalIndex})">Eliminar</button></td>
        `;

        tbody.appendChild(row);
    });
}

function convertirPDF(){
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const columnas = ['Nombre', 'Monto ($)', 'Medio de Pago'];
    const filas = registroDeVentas.map(venta => [
        venta.nombre,
        venta.monto,
        venta.tipoPago
    ]);

    doc.autoTable({
        head: [columnas],
        body: filas,
        startY: 10,
        margin: { top: 10 }
    });

    const totalEfectivo = registroDeVentas
        .filter(v => v.tipoPago === 'Efectivo')
        .reduce((sum, v) => sum + v.monto, 0);
    
    const totalMercadoPago = registroDeVentas
        .filter(v => v.tipoPago === 'Mercado Pago')
        .reduce((sum, v) => sum + v.monto, 0);
    
    const totalGeneral = registroDeVentas
        .reduce((sum, v) => sum + v.monto, 0);

    const posY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(12);
    doc.text(`Total Efectivo: $${totalEfectivo.toFixed(2)}`, 10, posY);
    doc.text(`Total Mercado Pago: $${totalMercadoPago.toFixed(2)}`, 10, posY + 10);
    doc.text(`TOTAL GENERAL: $${totalGeneral.toFixed(2)}`, 10, posY + 20);

    doc.save('ventas.pdf');
}
