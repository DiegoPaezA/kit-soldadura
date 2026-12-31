/*
  Temperatura y humedad con modulo DHT11 en J9 (A3).
  IMPORTANTE: retira JP3. El filtro deforma las senales digitales.
  Biblioteca: "DHT sensor library" de Adafruit.
*/
#include <DHT.h>

const byte PIN_DHT = A3;
DHT dht(PIN_DHT, DHT11);       // para un DHT22 cambia a DHT22

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);                 // el DHT11 necesita tiempo entre lecturas
  float humedad = dht.readHumidity();
  float temperatura = dht.readTemperature();

  if (isnan(humedad) || isnan(temperatura)) {
    Serial.println(F("Sin respuesta: revisa los cables y que JP3 este retirado"));
    return;
  }
  Serial.print(F("temperatura:"));
  Serial.print(temperatura, 1);
  Serial.print(F("\thumedad:"));
  Serial.println(humedad, 0);
}
