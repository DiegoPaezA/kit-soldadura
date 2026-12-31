/*
  Secuencia: una luz recorre los cinco LED de ida y vuelta.
  Muestra como usar un arreglo para no repetir codigo.
*/
const byte LEDS[] = {4, 5, 6, 13, A0};
const byte CANTIDAD = sizeof(LEDS);
const int PASO = 120;

void destello(byte indice) {
  digitalWrite(LEDS[indice], HIGH);
  delay(PASO);
  digitalWrite(LEDS[indice], LOW);
}

void setup() {
  for (byte i = 0; i < CANTIDAD; i++) pinMode(LEDS[i], OUTPUT);
}

void loop() {
  for (byte i = 0; i < CANTIDAD; i++) destello(i);          // ida
  for (byte i = CANTIDAD - 2; i > 0; i--) destello(i);      // vuelta, sin repetir los extremos
}
