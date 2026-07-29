// Variable global para almacenar tu Subscription Key
var AZURE_MAPS_KEY = '<TU_AZURE_MAPS_KEY>';

var map, datasource, popup, searchInput, resultsPanel, searchInputLength, centerMapOnResults;

// Número mínimo de caracteres antes de iniciar la búsqueda
var minSearchInputLength = 3;

// Retardo en milisegundos entre pulsaciones de teclas
var keyStrokeDelay = 150;

function getMap() {
    // Inicializar la instancia del mapa
    map = new atlas.Map('myMap', {
        center: [-118.270293, 34.039737],
        zoom: 14,
        view: 'Auto',
        language: 'es-ES',

        // Configuración de autenticación por Subscription Key
        authOptions: {
            authType: 'subscriptionKey',
            subscriptionKey: AZURE_MAPS_KEY
        }
    });

    // Guardar referencia del panel de resultados
    resultsPanel = document.getElementById("results-panel");

    // Evento para capturar el texto ingresado en el buscador
    searchInput = document.getElementById("search-input");
    searchInput.addEventListener("keyup", searchInputKeyup);

    // Crear un Pop-up reutilizable para los resultados
    popup = new atlas.Popup();

    // Esperar a que el mapa cargue sus recursos
    map.events.add('ready', function () {

        // Añadir el control de zoom
        map.controls.add(new atlas.control.ZoomControl(), {
            position: 'top-right'
        });

        // Crear una fuente de datos
        datasource = new atlas.source.DataSource();
        map.sources.add(datasource);

        // Crear capa de símbolos para mostrar los resultados
        var searchLayer = new atlas.layer.SymbolLayer(datasource, null, {
            iconOptions: {
                image: 'pin-round-darkblue',
                anchor: 'center',
                allowOverlap: true
            }
        });
        map.layers.add(searchLayer);

        // Evento click sobre un punto de la capa para desplegar el Pop-up
        map.events.add("click", searchLayer, function (e) {
            if (e.shapes && e.shapes.length > 0) {
                showPopup(e.shapes[0]);
            }
        });
    });
}

function searchInputKeyup(e) {
    centerMapOnResults = false;
    if (searchInput.value.length >= minSearchInputLength) {
        if (e.keyCode === 13) { // Presionar Enter
            centerMapOnResults = true;
        }
        
        setTimeout(function () {
            if (searchInputLength == searchInput.value.length) {
                search();
            }
        }, keyStrokeDelay);
    } else {
        resultsPanel.innerHTML = '';
    }
    searchInputLength = searchInput.value.length;
}

function search() {
    // Limpiar resultados y pop-ups anteriores
    datasource.clear();
    popup.close();
    resultsPanel.innerHTML = '';

    // Utilizar MapControlCredential para compartir autenticación con el servicio de búsqueda
    var pipeline = atlas.service.MapsURL.newPipeline(new atlas.service.MapControlCredential(map));

    // Construir el objeto SearchURL
    var searchURL = new atlas.service.SearchURL(pipeline);

    var query = document.getElementById("search-input").value;
    
    searchURL.searchPOI(atlas.service.Aborter.timeout(10000), query, {
        lon: map.getCamera().center[0],
        lat: map.getCamera().center[1],
        maxFuzzyLevel: 4,
        view: 'Auto'
    }).then((results) => {

        // Extraer la colección GeoJSON y añadirla al datasource
        var data = results.geojson.getFeatures();
        datasource.add(data);

        if (centerMapOnResults) {
            map.setCamera({
                bounds: data.bbox
            });
        }
        
        // Crear la lista HTML con los resultados
        var html = [];
        for (var i = 0; i < data.features.length; i++) {
            var r = data.features[i];
            html.push('<li onclick="itemClicked(\'', r.id, '\')" onmouseover="itemHovered(\'', r.id, '\')">');
            html.push('<div class="title">');
            if (r.properties.poi && r.properties.poi.name) {
                html.push(r.properties.poi.name);
            } else {
                html.push(r.properties.address.freeformAddress);
            }
            html.push('</div><div class="info">', r.properties.type, ': ', r.properties.address.freeformAddress, '</div>');
            if (r.properties.poi) {
                if (r.properties.phone) {
                    html.push('<div class="info">phone: ', r.properties.poi.phone, '</div>');
                }
                if (r.properties.poi.url) {
                    html.push('<div class="info"><a href="http://', r.properties.poi.url, '">http://', r.properties.poi.url, '</a></div>');
                }
            }
            html.push('</li>');
        }
        resultsPanel.innerHTML = html.join('');
    });
}

function itemHovered(id) {
    var shape = datasource.getShapeById(id);
    showPopup(shape);
}

function itemClicked(id) {
    var shape = datasource.getShapeById(id);
    map.setCamera({
        center: shape.getCoordinates(),
        zoom: 17
    });
}

function showPopup(shape) {
    var properties = shape.getProperties();
    
    var html = ['<div class="poi-box">'];
    html.push('<div class="poi-title-box"><b>');

    if (properties.poi && properties.poi.name) {
        html.push(properties.poi.name);
    } else {
        html.push(properties.address.freeformAddress);
    }
    html.push('</b></div>');
    
    html.push('<div class="poi-content-box">');
    html.push('<div class="info location">', properties.address.freeformAddress, '</div>');
    
    if (properties.poi) {
        if (properties.poi.phone) {
            html.push('<div class="info phone">', properties.poi.phone, '</div>');
        }
        if (properties.poi.url) {
            html.push('<div><a class="info website" href="http://', properties.poi.url, '">http://', properties.poi.url, '</a></div>');
        }
    }
    html.push('</div></div>');
    
    popup.setOptions({
        position: shape.getCoordinates(),
        content: html.join('')
    });
    popup.open(map);
}