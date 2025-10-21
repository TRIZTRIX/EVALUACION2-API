let paisesGlobal = [];

document.addEventListener('DOMContentLoaded', () => {
    obtenerDatos(); 

    document.getElementById('cargar').addEventListener('click', () => mostrarAleatorios(15));
    document.getElementById('buscar').addEventListener('click', buscarPais);
});

async function obtenerDatos() {
    try {
        const [capitalesRes, codigosRes, poblacionRes, banderasRes] = await Promise.all([
            fetch('https://countriesnow.space/api/v0.1/countries/capital'),
            fetch('https://countriesnow.space/api/v0.1/countries/codes'),
            fetch('https://countriesnow.space/api/v0.1/countries/population'),
            fetch('https://restcountries.com/v3.1/all?fields=name,flags')
        ]);

        const capitales = (await capitalesRes.json()).data;
        const codigos = (await codigosRes.json()).data;
        const poblacion = (await poblacionRes.json()).data;
        const banderas = await banderasRes.json();

        paisesGlobal = capitales.map(pais => {
            const nombreNormalizado = pais.name.toLowerCase();
            const codigo = codigos.find(c => c.name.toLowerCase() === nombreNormalizado);
            const pop = poblacion.find(p => p.country.toLowerCase() === nombreNormalizado);
            const bandera = banderas.find(b => b.name.common.toLowerCase() === nombreNormalizado);

            const poblacionFinal = pop ? pop.populationCounts.slice(-1)[0].value : 'N/A';

            return {
                name: pais.name,
                capital: pais.capital,
                codigo: codigo ? codigo.dial_code : '',
                poblacion: poblacionFinal,
                bandera: bandera ? bandera.flags.png : ''
            };
        });

        mostrarAleatorios(15);
    } catch (error) {
        console.error('Error al obtener datos:', error);
        document.getElementById('paises').innerHTML = '<p>Error al cargar los datos.</p>';
    }
}

function mostrarAleatorios(cantidad) {
    if (paisesGlobal.length === 0) return;

    const copia = [...paisesGlobal];
    const seleccion = [];

    while (seleccion.length < cantidad && copia.length > 0) {
        const indice = Math.floor(Math.random() * copia.length);
        seleccion.push(copia.splice(indice, 1)[0]);
    }

    mostrarPaises(seleccion);
}

function mostrarPaises(paises) {
    const contenedor = document.getElementById('paises');
    contenedor.innerHTML = '';

    paises.forEach(pais => {
        const poblacionFormateada =
            pais.poblacion && pais.poblacion !== 'N/A'
                ? pais.poblacion.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
                : 'N/A';

        const div = document.createElement('div');
        div.className = 'country-card';
        div.innerHTML = `
            <h4>${pais.name}</h4>
            <p>Capital: ${pais.capital}</p>
            <p>Código telefónico: ${pais.codigo}</p>
            <p>Población: ${poblacionFormateada}</p>
            ${pais.bandera ? `<img src="${pais.bandera}" alt="Bandera de ${pais.name}" width="100">` : '<p>Sin bandera disponible</p>'}
        `;
        contenedor.appendChild(div);
    });
}

function buscarPais() {
    const texto = document.getElementById('filtro').value.toLowerCase();
    const resultado = paisesGlobal.filter(p => p.name.toLowerCase().includes(texto));

    if (resultado.length > 0) {
        mostrarPaises(resultado);
    } else {
        document.getElementById('paises').innerHTML = '<p>No se encontró el país.</p>';
    }
}


