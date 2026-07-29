// Configuración de la clave
const AZURE_MAPS_KEY = '<TU_AZURE_MAPS_KEY>';

// Coordenadas iniciales [Longitud, Latitud] - Kilómetro 0, Plaza Murillo, La Paz
const PLAZA_MURILLO = [-68.1336, -16.4957]; 
const INITIAL_ZOOM = 16; // Zoom más cercano para ver la plaza

function initMap() {
    // 1. Instanciar el Mapa de Azure
    const map = new atlas.Map('mapContainer', {
        center: PLAZA_MURILLO,
        zoom: INITIAL_ZOOM,
        language: 'es-ES',
        authOptions: {
            authType: 'subscriptionKey',
            subscriptionKey: AZURE_MAPS_KEY
        }
    });

    // 2. Evento: Cuando el mapa termina de cargar sus recursos
    map.events.add('ready', () => {
        // Crear un marcador HTML en Plaza Murillo
        const marker = new atlas.HtmlMarker({
            htmlContent: '<div class="custom-marker">📍 Plaza Murillo (Km 0)</div>',
            position: PLAZA_MURILLO,
            pixelOffset: [0, -15]
        });

        // Agregar el marcador al mapa
        map.markers.add(marker);
    });
}

// Inicializar cuando la página esté lista
document.addEventListener('DOMContentLoaded', initMap);
