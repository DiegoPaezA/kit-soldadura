/*
  Pulsador: LED1 enciende mientras SW4 esta presionado.
  La placa tiene pull-up externo de 10k: pulsado = LOW.
*/
const byte SW4 = 7;
const byte LED1 = 4;

void setup() {
  pinMode(SW4, INPUT);        // no hace falta INPUT_PULLUP: R3 ya esta en la placa
  pinMode(LED1, OUTPUT);
}

void loop() {
  bool pulsado = digitalRead(SW4) == LOW;
  digitalWrite(LED1, pulsado);
}
