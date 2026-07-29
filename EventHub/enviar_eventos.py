import time
import json
import random
from azure.eventhub import EventHubProducerClient, EventData

# 1. Configuración de credenciales
CONNECTION_STR = "PEGA_AQUI_TU_CADENA_DE_CONEXION"
EVENTHUB_NAME = "telemetria-demo"

def enviar_telemetria_simulada():
    producer = EventHubProducerClient.from_connection_string(
        conn_str=CONNECTION_STR, 
        eventhub_name=EVENTHUB_NAME
    )
    
    print("🚀 Iniciando transmisión de datos a Azure Event Hubs...\n")

    with producer:
        for i in range(1, 11):
            datos = {
                "sensor_id": f"Sensor_Temp_{random.randint(1, 5)}",
                "temperatura": round(random.uniform(20.0, 38.0), 2),
                "humedad": round(random.uniform(40.0, 80.0), 2),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
            
            event_data_batch = producer.create_batch()
            event_data_batch.add(EventData(json.dumps(datos)))
            
            producer.send_batch(event_data_batch)
            print(f"  [ENVIADO Evento #{i}]: {datos}")
            time.sleep(1)

    print("\n✅ Transmisión completada con éxito.")

if __name__ == "__main__":
    enviar_telemetria_simulada()