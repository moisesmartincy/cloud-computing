// Configuración de la clave
const AZURE_MAPS_KEY = '<TU_AZURE_MAPS_KEY>';

// Coordenadas iniciales [Longitud, Latitud] - Ejemplo: Madrid [ -3.7037, 40.4167 ]
const INITIAL_CENTER = [-3.7037, 40.4167];
const INITIAL_ZOOM = 12;

function initMap() {
    // 1. Instanciar el Mapa de Azure
    const map = new atlas.Map('mapContainer', {
        center: INITIAL_CENTER,
        zoom: INITIAL_ZOOM,
        language: 'es-ES',
        authOptions: {
            authType: 'subscriptionKey',
            subscriptionKey: AZURE_MAPS_KEY
        }
    });

    // 2. Evento: Cuando el mapa termina de cargar sus recursos
    map.events.add('ready', () => {
        // Crear un marcador HTML en el centro
        const marker = new atlas.HtmlMarker({
            color: '#0078D4', // Azul Microsoft
            text: '1',
            position: INITIAL_CENTER
        });

        // Agregar el marcador al mapa
        map.markers.add(marker);
    });
}

// Inicializar cuando la página esté lista
document.addEventListener('DOMContentLoaded', initMap);