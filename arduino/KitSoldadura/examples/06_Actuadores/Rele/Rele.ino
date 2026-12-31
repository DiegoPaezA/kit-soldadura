/*
  Rele en J4 (A1), activado con SW4.
  Muchos modulos se activan con LOW; ajusta ACTIVO segun el tuyo.
  Practica solo con cargas de bajo voltaje. Nunca con 110 V.
*/
const byte RELE = A1;
const byte SW4 = 7;
const byte ACTIVO = LOW;                 // cambia a HIGH si tu modulo funciona al reves
const unsigned long DURACION = 3000;

void setup() {
  digitalWrite(RELE, !ACTIVO);           // primero el nivel de reposo
  pinMode(RELE, OUTPUT);                 // asi el rele no salta al iniciar
  pinMode(SW4, INPUT);
}

void loop() {
  if (digitalRead(SW4) == LOW) {
    digitalWrite(RELE, ACTIVO);
    delay(DURACION);
    digitalWrite(RELE, !ACTIVO);
  }
}
