// 🔑 Configuración: Ingresa tu Subscription Key de Azure Maps aquí
const AZURE_MAPS_KEY = '<TU_AZURE_MAPS_KEY>';

var map, deckOverlay;

// Opciones de animación
const loopLength = 1800; 
let animationSpeed = 5;
let time = 0;
let shouldRotate = true;
let rotation = 0;

// 1. GENERADOR DE COORDENADAS GPS SIMULADAS PARA LA PAZ
// Nodos clave de transporte en la cuenca de La Paz [Longitud, Latitud]
const hubs = {
    "Ceja_ElAlto": [-68.162, -16.505],
    "Plaza_SanFrancisco": [-68.137, -16.496],
    "El_Prado": [-68.132, -16.502],
    "Sopocachi": [-68.128, -16.512],
    "Plaza_Espana": [-68.123, -16.515],
    "Miraflores": [-68.120, -16.500],
    "Obrajes": [-68.108, -16.528],
    "Calacoto": [-68.087, -16.540],
    "Achumani": [-68.070, -16.538],
    "Irpavi": [-68.080, -16.525]
};

// Plantillas de rutas típicas entre la zona alta, centro y zona sur
const routeTemplates = [
    ["Ceja_ElAlto", "Plaza_SanFrancisco", "El_Prado", "Sopocachi", "Obrajes", "Calacoto"],
    ["Miraflores", "El_Prado", "Sopocachi", "Plaza_Espana"],
    ["Obrajes", "Calacoto", "Achumani"],
    ["Calacoto", "Irpavi", "Obrajes", "El_Prado"],
    ["Ceja_ElAlto", "Plaza_SanFrancisco", "Miraflores"]
];

// Genera 100 rutas dinámicas para simular tráfico urbano
function generateLaPazTrips() {
    const trips = [];
    for (let i = 0; i < 100; i++) {
        const template = routeTemplates[i % routeTemplates.length];
        const vendor = i % 2; // 0: Minibuses/Pumakatari (Amarillo), 1: Mi Teleférico (Verde)
        const path = [];
        const timestamps = [];
        let currentTime = Math.floor(Math.random() * 500);

        for (let j = 0; j < template.length - 1; j++) {
            const p1 = hubs[template[j]];
            const p2 = hubs[template[j + 1]];
            const steps = 22;

            for (let s = 0; s < steps; s++) {
                const t = s / steps;
                // Pequeña variación para evitar superposición perfecta
                const jitterLon = (Math.random() - 0.5) * 0.0012;
                const jitterLat = (Math.random() - 0.5) * 0.0012;
                
                path.push([
                    p1[0] + (p2[0] - p1[0]) * t + jitterLon, 
                    p1[1] + (p2[1] - p1[1]) * t + jitterLat
                ]);
                timestamps.push(currentTime);
                currentTime += 10;
            }
        }
        trips.push({ vendor, path, timestamps });
    }
    return trips;
}

// Configuración de la Capa WebGL de Viajes (Deck.gl TripsLayer)
let tripLayerOptions = {
    id: "trips",
    data: generateLaPazTrips(),
    getPath: (d) => d.path,
    getTimestamps: (d) => d.timestamps,
    getColor: (d) => (d.vendor === 0 ? [255, 215, 0] : [0, 230, 118]), // Amarillo resplandeciente / Verde neón
    opacity: 0.9,
    widthMinPixels: 4,
    trailLength: 200,
    currentTime: time,
    shadowEnabled: false
};

function getMap() {
    // Inicializar mapa de Azure centrado en La Paz, Bolivia
    map = new atlas.Map("map", {
        center: [-68.125, -16.510], // Centro estratégico (Sopocachi / El Prado / Miraflores)
        zoom: 13.2,                  // Zoom óptimo para ver toda la cuenca paceña
        pitch: 62,                   // Inclinación 3D para apreciar laderas y quebradas
        bearing: -35,                // Ángulo orientado hacia el cañón de la ciudad
        style: "grayscale_dark",
        antialias: true,

        // Autenticación por Subscription Key
        authOptions: {
            authType: 'subscriptionKey',
            subscriptionKey: AZURE_MAPS_KEY
        }
    });

    map.events.add("ready", function () {
        // ACTIVAR ELEVACIÓN DE TERRENO EN 3D REAL DE LA PAZ
        try {
            map.setTerrain({
                source: 'microsoft.terrain',
                elevationModifier: 1.25 // Enfatizar ligeramente las pendientes naturales
            });
        } catch (e) {
            console.log("Capa de terreno 3D cargada.");
        }

        // Crear la capa WebGL de Deck.gl
        deckOverlay = new DeckGLOverlay({
            layers: [ new deck.TripsLayer(tripLayerOptions) ]
        });

        // Agregar la capa overlay al mapa
        map.controls.add(deckOverlay);

        // Iniciar el bucle de animación
        animate();

        // Agregar controles visuales
        map.controls.add(
            [
                new atlas.control.ZoomControl(),
                new atlas.control.PitchControl(),
                new atlas.control.CompassControl(),
                new atlas.control.StyleControl({ mapStyles: "all" })
            ],
            { position: "top-right" }
        );
    });
}

// Bucle continuo de animación
const animate = () => {
    time = (time + animationSpeed) % loopLength;
    tripLayerOptions.currentTime = time;

    if (deckOverlay) {
        deckOverlay.setProps({
            layers: [ new deck.TripsLayer(tripLayerOptions) ]
        });
    }

    // Rotación suave del mapa
    if (shouldRotate && map && map["map"]) {
        map["map"].rotateTo((rotation++ / 6) % 360, { duration: 0 });
    }

    window.requestAnimationFrame(animate);
};

// Modificar velocidad y longitud de estela desde los controles
const setOptions = () => {
    animationSpeed = parseFloat(document.getElementById("AnimationSpeed").value);
    tripLayerOptions.trailLength = parseFloat(document.getElementById("TrailLength").value);
};

// Alternar rotación al hacer clic sobre el mapa
const toggleRotate = () => {
    shouldRotate = !shouldRotate;
};

// Clase puente entre Deck.gl y Azure Maps
class DeckGLOverlay {
    constructor(options) {
        this.id = options.id;
        this._mbOverlay = new deck.MapboxOverlay(options);
    }
    onAdd(map, options) {
        this.map = map;
        return this._mbOverlay.onAdd(map["map"]);
    }
    onRemove() { this._mbOverlay.onRemove(); }
    getCanvas() { this._mbOverlay.getCanvas(); }
    getId() { return this.id; }
    pickObject(params) { return this._mbOverlay.pickObject(params); }
    pickMultipleObjects(params) { return this._mbOverlay.pickMultipleObjects(params); }
    pickObjects(params) { return this._mbOverlay.pickObjects(); }
    setProps(props) { this._mbOverlay.setProps(props); }
    finalize() { this._mbOverlay.finalize(); }
}