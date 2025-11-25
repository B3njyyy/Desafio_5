
/* Función que obtiene los datos generales de la API (pagina 11 PDF) */
async function getIndicadores() {
    const res = await fetch("https://mindicador.cl/api");
    const data = await res.json();
    return data;
}

/*Función que obtiene y prepara los datos de los últimos 10 días para el grafico (pagina 19 PDF) */

async function getAndCreateDataToChart(moneda) {
    const res = await fetch(`https://mindicador.cl/api/${moneda}`);
    const data = await res.json();

    const ultimos10 = data.serie.slice(0, 10).reverse();

    const labels = ultimos10.map((punto) => {
        return punto.fecha.substring(0, 10);
    });

    const valores = ultimos10.map((punto) => punto.valor);

    const datasets = [
        {
            label: `Historial últimos 10 días (${moneda})`,
            borderColor: "rgb(255, 99, 132)",
            backgroundColor: "rgba(255, 99, 132, 0.2)",
            data: valores
        }
    ];

    return { labels, datasets };
}

let grafico = null; // se agrega esto para eliminar el grafico y hacer una nueva busqueda


/* Función que hace el grafico (pagina 20 PDF) */
async function renderGrafica(moneda) {
    const data = await getAndCreateDataToChart(moneda);

    const config = {
        type: "line",
        data: {
            labels: data.labels,
            datasets: data.datasets
        }
    };

    const myChart = document.getElementById("grafico");
    myChart.style.backgroundColor = "white";
    grafico = new Chart(myChart, config);
}


/*Funcion que convierte las monedas */
async function convertirMoneda() {
    const inputPesos = document.getElementById("pesos");
    const pesos = Number(inputPesos.value);
    const moneda = document.getElementById("moneda").value;
    const errorSpan = document.getElementById("error");
    const resultado = document.getElementById("resultado");

    errorSpan.textContent = "";
    resultado.textContent = "Resultado: -";

    if (!pesos || pesos <= 0) {
        errorSpan.textContent = "Debe ingresar un monto en pesos mayor a 0.";
        return;
    }

    try {
        const indicadores = await getIndicadores(); // se obtienen los indicadores de dolar o euro
        const valorMoneda = indicadores[moneda].valor; // valor de la moneda seleccionada    
        const conversion = (pesos / valorMoneda).toFixed(2); // se hace el cambio con 2 decimales
        resultado.textContent = `Resultado: $${conversion}`;

        // se pregunta si existe el grafico para destruirlo y no haya error
        if (grafico) {
            grafico.destroy();
        }

        await renderGrafica(moneda); //se hace el grafico
    } catch (e) {

        console.error(e);
        errorSpan.textContent = `Algo salió mal. Error: ${e.message}`;
    }
}
