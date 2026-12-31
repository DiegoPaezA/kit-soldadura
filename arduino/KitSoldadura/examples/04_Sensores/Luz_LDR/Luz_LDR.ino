/*
  Luz nocturna con modulo LDR en J8 (A2).
  El programa enciende LED1 cuando hay poca luz.
*/
const byte SENSOR = A2;
const byte LED1 = 4;

const int UMBRAL = 500;                // ajustalo con el monitor serie
const int MARGEN = 40;                 // evita parpadeo cerca del umbral
const bool OSCURO_ES_ALTO = true;      // ponlo en false si tu modulo funciona al reves

bool encendido = false;

void setup() {
  Serial.begin(9600);
  pinMode(LED1, OUTPUT);
}

void loop() {
  int lectura = analogRead(SENSOR);
  int oscuridad = OSCURO_ES_ALTO ? lectura : 1023 - lectura;

  if (oscuridad > UMBRAL + MARGEN) encendido = true;
  if (oscuridad < UMBRAL - MARGEN) encendido = false;
  digitalWrite(LED1, encendido);

  Serial.print(F("oscuridad:"));
  Serial.print(oscuridad);
  Serial.print(F("\tumbral:"));
  Serial.println(UMBRAL);
  delay(100);
}
