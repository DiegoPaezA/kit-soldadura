/*
  Humedad del suelo en J12 (A7), con calibracion por constantes.
  A7 solo admite analogRead().
*/
const byte SENSOR = A7;
const byte LED1 = 4;

// Calibra: anota la lectura al aire (SECO) y en agua (MOJADO).
const int SECO = 800;
const int MOJADO = 350;
const int MINIMO = 30;          // % por debajo del cual avisa

void setup() {
  Serial.begin(9600);
  pinMode(LED1, OUTPUT);
}

void loop() {
  int lectura = analogRead(SENSOR);
  int humedad = constrain(map(lectura, SECO, MOJADO, 0, 100), 0, 100);
  digitalWrite(LED1, humedad < MINIMO);

  Serial.print(F("lectura:"));
  Serial.print(lectura);
  Serial.print(F("\thumedad:"));
  Serial.println(humedad);
  delay(500);
}
