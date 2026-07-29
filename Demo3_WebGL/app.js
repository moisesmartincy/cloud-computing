// 🔑 Variable global para tu Subscription Key de Azure Maps
const AZURE_MAPS_KEY = '<TU_AZURE_MAPS_KEY>';

var map, deckOverlay;

// Opciones de animación
const loopLength = 1800; // Unidad correspondiente a las marcas de tiempo en el JSON
let animationSpeed = 5;
let time = 500;
let shouldRotate = true;
let rotation = 0;

// Opciones de la capa de viajes (TripsLayer)
let tripLayerOptions = {
    id: "trips",
    // URL directa desde GitHub raw para evitar bloqueos
    data: "https://raw.githubusercontent.com/Azure-Samples/AzureMapsCodeSamples/main/Samples/3D-layer/newyork/trips-v7.json",
    getPath: (d) => d.path,
    getTimestamps: (d) => d.timestamps,
    getColor: (d) => (d.vendor === 0 ? [250, 250, 93] : [50, 230, 50]), // Taxis amarillos / verdes
    opacity: 0.8,         // Opacidad aumentada para dar mayor resplandor
    widthMinPixels: 3,    // Grosor de línea ajustado para verse claramente en vista panorámica
    trailLength: 180,
    currentTime: time,
    shadowEnabled: false
};

function getMap() {
    // Inicializar la instancia del mapa con el encuadre exacto de Manhattan
    map = new atlas.Map("map", {
        center: [-73.985130, 40.730000], // Coordenadas centradas en el bajo Manhattan
        zoom: 12.8,                      // Zoom panorámico para abarcar toda la isla
        pitch: 50,                       // Inclinación 3D de la perspectiva
        bearing: -20,                    // Ángulo de orientación de la cámara
        style: "grayscale_dark",
        antialias: true,

        // Autenticación por clave primaria
        authOptions: {
            authType: 'subscriptionKey',
            subscriptionKey: AZURE_MAPS_KEY
        }
    });

    // Esperar a que el SDK de Azure Maps esté listo
    map.events.add("ready", function () {
        // Instanciar la capa WebGL de Deck.gl
        deckOverlay = new DeckGLOverlay({
            layers: [
                new deck.TripsLayer(tripLayerOptions)
            ]
        });

        // Agregar el overlay al mapa
        map.controls.add(deckOverlay);

        // Iniciar la animación
        animate();

        // Agregar controles visuales
        map.controls.add(
            [
                new atlas.control.ZoomControl(),
                new atlas.control.PitchControl(),
                new atlas.control.CompassControl(),
                new atlas.control.StyleControl({
                    mapStyles: "all"
                })
            ],
            {
                position: "top-right"
            }
        );
    });
}

// Bucle continuo de animación
const animate = () => {
    time = (time + animationSpeed) % loopLength;

    // Actualizar la marca de tiempo de los recorridos
    tripLayerOptions.currentTime = time;

    // Redibujar la capa de Deck.gl
    if (deckOverlay) {
        deckOverlay.setProps({
            layers: [
                new deck.TripsLayer(tripLayerOptions)
            ]
        });
    }

    // Rotación suave del mapa en 360 grados
    if (shouldRotate && map && map["map"]) {
        map["map"].rotateTo((rotation++ / 5) % 360, { duration: 0 });
    }

    window.requestAnimationFrame(animate);
};

// Ajustar parámetros desde los controles deslizantes
const setOptions = () => {
    animationSpeed = parseFloat(document.getElementById("AnimationSpeed").value);
    tripLayerOptions.trailLength = parseFloat(document.getElementById("TrailLength").value);
};

// Alternar rotación al pulsar en el mapa
const toggleRotate = () => {
    shouldRotate = !shouldRotate;
};

// Adaptador personalizado entre Deck.gl y Azure Maps
class DeckGLOverlay {
    constructor(options) {
        this.id = options.id;
        this._mbOverlay = new deck.MapboxOverlay(options);
    }

    onAdd(map, options) {
        this.map = map;
        return this._mbOverlay.onAdd(map["map"]);
    }

    onRemove() {
        this._mbOverlay.onRemove();
    }

    getCanvas() {
        this._mbOverlay.getCanvas();
    }

    getId() {
        return this.id;
    }

    pickObject(params) {
        return this._mbOverlay.pickObject(params);
    }

    pickMultipleObjects(params) {
        return this._mbOverlay.pickMultipleObjects(params);
    }

    pickObjects(params) {
        return this._mbOverlay.pickObjects();
    }

    setProps(props) {
        this._mbOverlay.setProps(props);
    }

    finalize() {
        this._mbOverlay.finalize();
    }
}