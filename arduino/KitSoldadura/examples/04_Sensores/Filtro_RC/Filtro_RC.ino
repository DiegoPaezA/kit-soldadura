/*
  Efecto del filtro RC en J8.
  Mide cuanto varia la senal (pico a pico) con JP2 puesto y retirado.
*/
const byte SENSOR = A2;
const int MUESTRAS = 500;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int minimo = 1023;
  int maximo = 0;
  for (int i = 0; i < MUESTRAS; i++) {
    int lectura = analogRead(SENSOR);
    minimo = min(minimo, lectura);
    maximo = max(maximo, lectura);
  }
  Serial.print(F("pico_a_pico_mV:"));
  Serial.println((maximo - minimo) * 5000.0 / 1023.0, 0);
  delay(200);
}
