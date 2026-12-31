/*
  Leer el potenciometro R11 y convertir la lectura a voltios.
  Esta en A6, un pin que solo admite analogRead().
*/
const byte POT = A6;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int lectura = analogRead(POT);              // 0 a 1023
  float voltios = lectura * 5.0 / 1023.0;

  Serial.print(F("lectura:"));
  Serial.print(lectura);
  Serial.print(F("\tvoltios:"));
  Serial.println(voltios, 2);
  delay(100);
}
