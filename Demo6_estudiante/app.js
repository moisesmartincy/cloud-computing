document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const btnTriggerFunc = document.getElementById('btn-trigger-func');
    const invocationsCount = document.getElementById('invocations-count');
    const responseTime = document.getElementById('response-time');
    
    const btnSimulateEvent = document.getElementById('btn-simulate-event');
    const eventLog = document.getElementById('event-log');
    
    // State
    let invocations = 1245;
    
    // Azure Function Simulation
    btnTriggerFunc.addEventListener('click', () => {
        // Change button state
        const originalText = btnTriggerFunc.innerText;
        btnTriggerFunc.innerText = 'Ejecutando...';
        btnTriggerFunc.disabled = true;
        btnTriggerFunc.style.backgroundColor = '#64748b'; // disabled color
        
        // Simulate network latency (50ms - 300ms)
        const latency = Math.floor(Math.random() * 250) + 50;
        
        setTimeout(() => {
            // Update metrics
            invocations++;
            invocationsCount.innerText = invocations.toLocaleString();
            responseTime.innerText = `${latency} ms`;
            
            // Restore button state
            btnTriggerFunc.innerText = 'Ejecución Exitosa!';
            btnTriggerFunc.style.backgroundColor = '#10b981'; // success green
            
            setTimeout(() => {
                btnTriggerFunc.innerText = originalText;
                btnTriggerFunc.disabled = false;
                btnTriggerFunc.style.backgroundColor = ''; // reset to CSS default
            }, 1500);
            
        }, latency);
    });

    // Event Hub Simulation
    btnSimulateEvent.addEventListener('click', () => {
        const now = new Date();
        const timeString = now.toLocaleTimeString('es-ES', { hour12: false });
        const temp = Math.floor(Math.random() * 15) + 20; // 20 - 34 degrees
        const devices = ['IoT Hub', 'Sensor de Humedad', 'Cámara Térmica', 'Medidor Inteligente'];
        const randomDevice = devices[Math.floor(Math.random() * devices.length)];
        
        const newEvent = document.createElement('li');
        newEvent.innerText = `[${timeString}] Evento recibido desde ${randomDevice}: Temp ${temp}°C`;
        
        eventLog.appendChild(newEvent);
        
        // Auto-scroll to bottom
        eventLog.parentElement.scrollTop = eventLog.parentElement.scrollHeight;
        
        // Keep only last 20 events to avoid memory bloat
        if (eventLog.children.length > 20) {
            eventLog.removeChild(eventLog.firstChild);
        }
    });
});
