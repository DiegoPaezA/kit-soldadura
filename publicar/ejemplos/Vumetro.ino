/*
  Vumetro: el potenciometro llena una barra de cinco LED.
*/
const byte POT = A6;
const byte LEDS[] = {4, 5, 6, 13, A0};

void setup() {
  for (byte i = 0; i < 5; i++) pinMode(LEDS[i], OUTPUT);
}

void loop() {
  int lectura = analogRead(POT);
  byte nivel = map(lectura, 0, 1023, 0, 5);     // cuantos LED encender
  if (lectura > 1000) nivel = 5;                // map() trunca: asegura el tope
  for (byte i = 0; i < 5; i++) digitalWrite(LEDS[i], i < nivel);
  delay(20);
}
