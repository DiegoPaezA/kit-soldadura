/*
  Parpadeo: el "hola mundo" de la placa.
  LED1 esta en D4 y necesita el puente JP1.
*/
const byte LED1 = 4;
const int TIEMPO = 500;      // milisegundos

void setup() {
  pinMode(LED1, OUTPUT);
}

void loop() {
  digitalWrite(LED1, HIGH);  // 5 V: enciende
  delay(TIEMPO);
  digitalWrite(LED1, LOW);   // 0 V: apaga
  delay(TIEMPO);
}
