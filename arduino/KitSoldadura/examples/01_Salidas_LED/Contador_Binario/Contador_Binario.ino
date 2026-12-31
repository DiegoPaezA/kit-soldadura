/*
  Contador binario de 0 a 31 con los cinco LED.
  LED5 (A0) es el bit de menor peso y LED1 (D4) el de mayor peso.
*/
const byte BITS[] = {A0, 13, 6, 5, 4};     // bit 0 a bit 4

void mostrar(byte numero) {
  for (byte i = 0; i < 5; i++) {
    digitalWrite(BITS[i], bitRead(numero, i));
  }
}

void setup() {
  Serial.begin(9600);
  for (byte i = 0; i < 5; i++) pinMode(BITS[i], OUTPUT);
}

void loop() {
  for (byte n = 0; n < 32; n++) {
    mostrar(n);
    Serial.print(n);
    Serial.print(F(" = "));
    for (int8_t i = 4; i >= 0; i--) Serial.print(bitRead(n, i));
    Serial.println();
    delay(700);
  }
}
